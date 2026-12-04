"use client"

import { useT } from "@lib/i18n/client"
import { MagnifyingGlass } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { Field, FieldGroup, FieldRow, SelectField } from "@modules/checkout/components/field"
import Spinner from "@modules/common/icons/spinner"
import { useEffect, useRef, useState } from "react"

/** Endereço brasileiro. Nome e telefone vêm da seção Identificação. */
export type AddressForm = {
  postal_code: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  province: string
}

export const BR_STATES: [string, string][] = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"],
  ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"],
  ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"],
  ["MG", "Minas Gerais"], ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"],
  ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"],
  ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"],
  ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"],
]

export const emptyAddress = (): AddressForm => ({
  postal_code: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  province: "SP",
})

/** Lê um endereço do carrinho. `address_1` guarda "Rua, número"; `company` guarda o bairro. */
export const addressFromCart = (
  address: HttpTypes.StoreCartAddress | null | undefined
): AddressForm => {
  // A Avallio cria o carrinho com um endereço só com o país; para o formulário é como se não houvesse.
  if (!address || !address.postal_code) return emptyAddress()
  const line = address.address_1 ?? ""
  const cut = line.lastIndexOf(", ")
  return {
    postal_code: address.postal_code ?? "",
    street: cut > 0 ? line.slice(0, cut) : line,
    number: cut > 0 ? line.slice(cut + 2) : "",
    complement: address.address_2 ?? "",
    neighborhood: address.company ?? "",
    city: address.city ?? "",
    province: address.province || "SP",
  }
}

export type Person = { first_name: string; last_name: string; phone: string }

export const addressToCart = (form: AddressForm, person: Person) => ({
  first_name: person.first_name,
  last_name: person.last_name,
  phone: person.phone,
  address_1: [form.street.trim(), form.number.trim()].filter(Boolean).join(", "),
  address_2: form.complement.trim(),
  company: form.neighborhood.trim(),
  postal_code: form.postal_code.trim(),
  city: form.city.trim(),
  province: form.province,
  country_code: "br",
})

export const isAddressComplete = (form: AddressForm) =>
  !!(
    form.postal_code.replace(/\D/g, "").length === 8 &&
    form.street.trim() &&
    form.number.trim() &&
    form.city.trim() &&
    form.province
  )

export const maskCep = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8)
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}

export const maskPhone = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const maskCpf = (value: string) => {
  const d = value.replace(/\D/g, "").slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
}

/** Valida os dígitos verificadores do CPF. */
export const isValidCpf = (value: string) => {
  const d = value.replace(/\D/g, "")
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const check = (len: number) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i)
    const rest = (sum * 10) % 11
    return (rest === 10 ? 0 : rest) === Number(d[len])
  }
  return check(9) && check(10)
}

type AddressFieldsProps = {
  value: AddressForm
  onChange: (next: AddressForm) => void
  prefix: string
  cepLookup?: boolean
}

const AddressFields = ({ value, onChange, prefix, cepLookup = true }: AddressFieldsProps) => {
  const t = useT()
  const [loadingCep, setLoadingCep] = useState(false)
  // A consulta do CEP demora; ela deve preencher a partir do que está na tela agora, não do que existia ao digitar.
  const latest = useRef(value)
  useEffect(() => {
    latest.current = value
  }, [value])

  const set = (patch: Partial<AddressForm>) => onChange({ ...value, ...patch })

  const lookupCep = async (cep: string) => {
    const digits = cep.replace(/\D/g, "")
    if (!cepLookup || digits.length !== 8) return
    setLoadingCep(true)
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data = res.ok ? await res.json() : null
      if (data && !data.erro) {
        const current = latest.current
        onChange({
          ...current,
          postal_code: maskCep(digits),
          street: data.logradouro || current.street,
          neighborhood: data.bairro || current.neighborhood,
          city: data.localidade || current.city,
          province: data.uf || current.province,
        })
      }
    } catch {
      // Sem internet ou ViaCEP fora do ar: o cliente preenche à mão.
    } finally {
      setLoadingCep(false)
    }
  }

  return (
    <FieldGroup>
      <Field
        grouped
        label={t("Postal code")}
        name={`${prefix}.postal_code`}
        autoComplete="postal-code"
        inputMode="numeric"
        value={value.postal_code}
        onChange={(e) => {
          const next = maskCep(e.target.value)
          set({ postal_code: next })
          lookupCep(next)
        }}
        required
        icon={loadingCep ? <Spinner size={16} /> : <MagnifyingGlass />}
        data-testid={`${prefix}-postal-code-input`}
      />

      <FieldRow cols="grid-cols-[1fr_120px]">
        <Field
        grouped
          label={t("Address")}
          name={`${prefix}.street`}
          autoComplete="address-line1"
          value={value.street}
          onChange={(e) => set({ street: e.target.value })}
          required
          data-testid={`${prefix}-address-input`}
        />
        <Field
        grouped
          label={t("Number")}
          name={`${prefix}.number`}
          value={value.number}
          onChange={(e) => set({ number: e.target.value })}
          required
          data-testid={`${prefix}-number-input`}
        />
      </FieldRow>

      <FieldRow>
        <Field
        grouped
          label={t("Apartment, suite, etc. (optional)")}
          name={`${prefix}.complement`}
          autoComplete="address-line2"
          value={value.complement}
          onChange={(e) => set({ complement: e.target.value })}
          data-testid={`${prefix}-complement-input`}
        />
        <Field
        grouped
          label={t("Neighborhood")}
          name={`${prefix}.neighborhood`}
          value={value.neighborhood}
          onChange={(e) => set({ neighborhood: e.target.value })}
          data-testid={`${prefix}-neighborhood-input`}
        />
      </FieldRow>

      <FieldRow>
        <Field
        grouped
          label={t("City")}
          name={`${prefix}.city`}
          autoComplete="address-level2"
          value={value.city}
          onChange={(e) => set({ city: e.target.value })}
          required
          data-testid={`${prefix}-city-input`}
        />
        <SelectField
        grouped
          label={t("State")}
          name={`${prefix}.province`}
          value={value.province}
          onChange={(e) => set({ province: e.target.value })}
          data-testid={`${prefix}-province-select`}
        >
          {BR_STATES.map(([uf, name]) => (
            <option key={uf} value={uf}>
              {name}
            </option>
          ))}
        </SelectField>
      </FieldRow>
    </FieldGroup>
  )
}

export default AddressFields
