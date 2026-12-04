"use client"

import React, { useState } from "react"

interface ShippingOption {
  id: string
  name: string
  service: string
  price: number
  price_formatted: string
  days: string
  is_free: boolean
  highlight?: boolean
}

export default function ShippingCalculator({
  productPrice = 0,
}: {
  productPrice?: number
}) {
  const [cep, setCep] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{
    address?: { city?: string; state?: string }
    rates?: ShippingOption[]
  } | null>(null)

  const formatCep = (value: string) => {
    const raw = value.replace(/\D/g, "").slice(0, 8)
    if (raw.length > 5) {
      return `${raw.slice(0, 5)}-${raw.slice(5)}`
    }
    return raw
  }

  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const cleanCep = cep.replace(/\D/g, "")
    if (cleanCep.length !== 8) {
      setError("Digite um CEP válido com 8 dígitos.")
      setResult(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Usar a rota interna da Avallio ou chamada direta com fallback
      const backendUrl =
        process.env.NEXT_PUBLIC_AVALLIO_BACKEND_URL || "http://localhost:9000"
      const publishableKey =
        process.env.NEXT_PUBLIC_AVALLIO_PUBLISHABLE_KEY || ""

      const res = await fetch(`${backendUrl}/store/shipping`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey,
        },
        body: JSON.stringify({
          postal_code: cleanCep,
          subtotal: productPrice,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setResult(data)
      } else {
        // Fallback local se o backend não estiver respondendo
        const ufRes = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)
        if (ufRes.ok) {
          const vdata = await ufRes.json()
          if (!vdata.erro) {
            const uf = (vdata.uf || "SP").toUpperCase()
            const isSudeste = ["SP", "RJ", "MG", "ES"].includes(uf)
            const pacPrice = uf === "SP" ? 14.9 : isSudeste ? 18.9 : 24.9
            const sedexPrice = uf === "SP" ? 24.9 : isSudeste ? 29.9 : 39.9
            const isFree = productPrice >= 199

            setResult({
              address: { city: vdata.localidade, state: uf },
              rates: [
                {
                  id: "pac",
                  name: isFree
                    ? "Frete Grátis (Econômico)"
                    : "Entrega Econômica (PAC)",
                  service: "PAC",
                  price: isFree ? 0 : pacPrice,
                  price_formatted: isFree
                    ? "Grátis"
                    : `R$ ${pacPrice.toFixed(2).replace(".", ",")}`,
                  days: uf === "SP" ? "2 a 4 dias úteis" : "4 a 6 dias úteis",
                  is_free: isFree,
                },
                {
                  id: "sedex",
                  name: "Entrega Expressa (SEDEX)",
                  service: "SEDEX",
                  price: sedexPrice,
                  price_formatted: `R$ ${sedexPrice.toFixed(2).replace(".", ",")}`,
                  days: uf === "SP" ? "1 a 2 dias úteis" : "2 a 3 dias úteis",
                  is_free: false,
                },
              ],
            })
            return
          }
        }
        setError("Não foi possível calcular o frete para este CEP.")
      }
    } catch {
      setError("Erro ao calcular o frete. Verifique o CEP e tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-ui-border-base bg-ui-bg-subtle/40 p-4 transition-all">
      <div className="flex items-center gap-2 mb-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ui-fg-muted"
        >
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
          <circle cx="17" cy="18.5" r="2.5" />
          <circle cx="7" cy="18.5" r="2.5" />
        </svg>
        <span className="text-sm font-semibold text-ui-fg-base">
          Calcular frete e prazo de entrega
        </span>
      </div>

      <form onSubmit={handleCalculate} className="flex gap-2">
        <input
          type="text"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(formatCep(e.target.value))}
          maxLength={9}
          className="h-10 flex-1 rounded-lg border border-ui-border-base bg-ui-bg-base px-3 text-sm text-ui-fg-base focus:border-ui-fg-base focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={loading || cep.replace(/\D/g, "").length !== 8}
          className="h-10 px-4 rounded-lg bg-ui-fg-base text-ui-bg-base text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {loading ? "Calculando..." : "Calcular"}
        </button>
      </form>

      <a
        href="https://buscacepinter.correios.com.br/app/endereco/index.php"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 inline-block text-[11px] text-ui-fg-muted hover:underline"
      >
        Não sei meu CEP
      </a>

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {result && result.rates && (
        <div className="mt-3 space-y-2 pt-2 border-t border-ui-border-base">
          {result.address?.city && (
            <p className="text-xs text-ui-fg-muted">
              Entrega para{" "}
              <strong className="text-ui-fg-base">
                {result.address.city} - {result.address.state}
              </strong>
            </p>
          )}
          {result.rates.map((rate) => (
            <div
              key={rate.id}
              className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
                rate.is_free
                  ? "border-green-300 bg-green-50/70"
                  : "border-ui-border-base bg-ui-bg-base"
              }`}
            >
              <div>
                <p className="font-semibold text-ui-fg-base">{rate.name}</p>
                <p className="text-[11px] text-ui-fg-muted">{rate.days}</p>
              </div>
              <span
                className={`font-semibold text-sm ${
                  rate.is_free ? "text-green-700 font-bold" : "text-ui-fg-base"
                }`}
              >
                {rate.price_formatted}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

