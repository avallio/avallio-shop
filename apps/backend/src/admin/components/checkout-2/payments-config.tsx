import { Trash } from "@medusajs/icons"
import {
  Alert,
  Button,
  IconButton,
  Select,
  StatusBadge,
  Text,
  usePrompt,
} from "@medusajs/ui"
import { useState } from "react"
import {
  GATEWAYS,
  METHODS,
  PAYMENTS_DEFAULTS,
  PAYMENTS_KEY,
  gatewayLabel,
  removeAffiliation,
  toggleAffiliation,
  validateAffiliation,
  type Affiliation,
  type Gateway,
  type PaymentsStore,
} from "../../lib/checkout-2/payments"
import { newId, usePersisted } from "../../lib/checkout-2/use-persisted"
import {
  HelpText,
  LoadingSkeleton,
  Section,
  SelectField,
  TextField,
} from "./fields"
import { EditorColumn } from "./page-layout"

const NO_AFFILIATION = "none"

export const PaymentsConfig = () => {
  const [store, update] = usePersisted<PaymentsStore>(
    PAYMENTS_KEY,
    PAYMENTS_DEFAULTS
  )
  const [adding, setAdding] = useState(false)
  const [gateway, setGateway] = useState<Gateway | "">("")
  const [name, setName] = useState("")
  const [touched, setTouched] = useState(false)
  const prompt = usePrompt()

  if (!store) {
    return <LoadingSkeleton />
  }

  const errors = validateAffiliation(name, gateway, store.affiliations)
  const closeForm = () => {
    setAdding(false)
    setGateway("")
    setName("")
    setTouched(false)
  }
  const create = () => {
    setTouched(true)
    if (Object.keys(errors).length) {
      return
    }
    update((s) => ({
      ...s,
      affiliations: [
        ...s.affiliations,
        {
          id: newId(),
          gateway: gateway as Gateway,
          name: name.trim(),
          active: true,
        },
      ],
    }))
    closeForm()
  }

  const nameOf = (id?: string | null) =>
    store.affiliations.find((a) => a.id === id)?.name
  const activeAffiliations = store.affiliations.filter((a) => a.active)
  const usedBy = (id: string) =>
    METHODS.filter((m) => store.routing[m.key] === id).length

  const remove = async (a: Affiliation) => {
    const count = usedBy(a.id)
    const confirmed = await prompt({
      title: `Excluir "${a.name}"?`,
      description: count
        ? `Os ${count} meio(s) de pagamento que usam esta afiliação ficarão sem afiliação.`
        : "Esta afiliação será removida.",
      confirmText: "Excluir",
      cancelText: "Voltar",
    })
    if (confirmed) {
      update((s) => removeAffiliation(s, a.id))
    }
  }

  const methodRow = (m: (typeof METHODS)[number]) => {
    const id = store.routing[m.key]
    const selectable = activeAffiliations.some((a) => a.id === id)
    return (
      <li
        key={m.key}
        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
      >
        <div>
          <Text size="small" weight="plus" leading="compact">
            {m.label}
          </Text>
          <Text size="small" className="text-ui-fg-subtle">
            {nameOf(id) ?? "Nenhuma afiliação"}
          </Text>
        </div>
        <Select
          value={selectable && id ? id : NO_AFFILIATION}
          disabled={!activeAffiliations.length}
          onValueChange={(v) =>
            update((s) => ({
              ...s,
              routing: {
                ...s.routing,
                [m.key]: v === NO_AFFILIATION ? null : v,
              },
            }))
          }
        >
          <Select.Trigger
            aria-label={`Afiliação para ${m.label}`}
            className="w-64 max-w-full"
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            <Select.Item value={NO_AFFILIATION}>Nenhuma</Select.Item>
            {activeAffiliations.map((a) => (
              <Select.Item key={a.id} value={a.id}>
                {a.name} ({gatewayLabel(a.gateway)})
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </li>
    )
  }

  return (
    <EditorColumn>
      <Section
        title={`Você tem ${store.affiliations.length} ${store.affiliations.length === 1 ? "afiliação" : "afiliações"}`}
        action={
          !adding && (
            <Button
              size="small"
              variant="secondary"
              onClick={() => setAdding(true)}
            >
              Nova afiliação
            </Button>
          )
        }
      >
        <HelpText>
          Os serviços que processam as transações financeiras da sua loja.
        </HelpText>
        {store.affiliations.length === 0 && !adding && (
          <HelpText>
            Nenhuma afiliação cadastrada. Cadastre uma para liberar os meios de
            pagamento.
          </HelpText>
        )}
        {store.affiliations.length > 0 && (
          <ul className="divide-y">
            {store.affiliations.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <Text size="small" weight="plus" leading="compact">
                    {a.name}
                  </Text>
                  <Text size="small" className="text-ui-fg-subtle">
                    {gatewayLabel(a.gateway)} · {usedBy(a.id)} meio(s) de
                    pagamento
                  </Text>
                </div>
                <div className="flex items-center gap-x-2">
                  <StatusBadge color={a.active ? "green" : "grey"}>
                    {a.active ? "Ativa" : "Inativa"}
                  </StatusBadge>
                  <Button
                    size="small"
                    variant="secondary"
                    onClick={() => update((s) => toggleAffiliation(s, a.id))}
                  >
                    {a.active ? "Desativar" : "Ativar"}
                  </Button>
                  <IconButton
                    size="small"
                    variant="transparent"
                    aria-label={`Excluir ${a.name}`}
                    onClick={() => remove(a)}
                  >
                    <Trash />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        {adding && (
          <div className="flex flex-col gap-y-4">
            <SelectField
              label="Gateway"
              value={gateway}
              placeholder="Escolha..."
              options={GATEWAYS}
              onChange={setGateway}
              error={touched ? errors.gateway : undefined}
            />
            <TextField
              label="Nome da afiliação"
              value={name}
              onChange={setName}
              error={touched ? errors.name : undefined}
            />
            <Alert>
              As chaves de acesso do gateway não são pedidas aqui: segredo não
              pode ficar guardado nestas configurações. Elas entram em uma etapa
              própria, em cofre seguro.
            </Alert>
            <div className="flex justify-end gap-x-2">
              <Button size="small" variant="secondary" onClick={closeForm}>
                Cancelar
              </Button>
              <Button size="small" onClick={create}>
                Cadastrar
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section title="Cartões">
        <ul className="divide-y">
          {METHODS.filter((m) => m.group === "card").map(methodRow)}
        </ul>
      </Section>

      <Section title="Boleto, depósito e Pix">
        <ul className="divide-y">
          {METHODS.filter((m) => m.group === "other").map(methodRow)}
        </ul>
      </Section>
    </EditorColumn>
  )
}
