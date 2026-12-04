"use client"

import { useEffect, useRef, useState } from "react"
import { PeakChart } from "../../../components/ui/peak-chart"

// Dados fictícios: troque por chamadas reais à API quando o painel for ligado ao backend.
const PERIODS = ["Semanal", "Mensal", "Anual"]

const REVENUE: Record<string, { data: number[]; labels: string[] }> = {
  Semanal: {
    data: [9.8, 11.2, 10.4, 13.6, 17.9, 21.3, 18.1],
    labels: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
  },
  Mensal: {
    data: [5.2, 5.8, 6.1, 5.9, 6.7, 7.4, 6.9, 7.8, 8.6, 8.1, 7.5, 9.2, 10.1, 9.7, 8.9, 9.4, 10.6, 11.8, 11.2, 10.9, 12.1, 12.8, 12.3, 11.6, 13.4, 14.2, 13.8, 14.9, 15.6, 16.2],
    labels: Array.from({ length: 30 }, (_, i) => `Dia ${i + 1}`),
  },
  Anual: {
    data: [142, 158, 171, 149, 193, 214, 207, 236, 228, 251, 262, 298],
    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  },
}

const ORDERS: Record<string, { data: number[]; labels: string[] }> = {
  Semanal: { data: [38, 44, 41, 52, 67, 79, 63], labels: REVENUE.Semanal.labels },
  Mensal: { data: [18, 21, 19, 24, 28, 30, 27, 33, 35, 31, 29, 38, 42, 40, 36, 39, 44, 48, 46, 43, 50, 53, 51, 47, 55, 58, 56, 61, 64, 68], labels: REVENUE.Mensal.labels },
  Anual: { data: [512, 548, 602, 570, 655, 701, 688, 742, 719, 806, 833, 921], labels: REVENUE.Anual.labels },
}

const KPIS = [
  { label: "Faturamento no mês", value: "R$ 302.700", delta: "+12,4%", up: true },
  { label: "Pedidos", value: "1.234", delta: "+8,1%", up: true },
  { label: "Ticket médio", value: "R$ 245,30", delta: "-2,3%", up: false },
  { label: "Taxa de conversão", value: "3,8%", delta: "+0,4 p.p.", up: true },
]

const TOP_PRODUCTS = [
  { name: "Tênis Runner Pro", units: 214, revenue: "R$ 42.780", share: 100 },
  { name: "Mochila Urbana 20L", units: 158, revenue: "R$ 25.280", share: 74 },
  { name: "Fone Bluetooth Lite", units: 131, revenue: "R$ 18.340", share: 61 },
  { name: "Camiseta Algodão Básica", units: 297, revenue: "R$ 14.850", share: 48 },
  { name: "Relógio Minimal Prata", units: 64, revenue: "R$ 12.160", share: 36 },
]

const RECENT_ORDERS = [
  { id: "#10482", customer: "Ana Souza", total: "R$ 329,90", status: "Pago" },
  { id: "#10481", customer: "Bruno Lima", total: "R$ 119,90", status: "Enviado" },
  { id: "#10480", customer: "Carla Mendes", total: "R$ 574,50", status: "Pendente" },
  { id: "#10479", customer: "Diego Alves", total: "R$ 89,90", status: "Enviado" },
  { id: "#10478", customer: "Elisa Rocha", total: "R$ 249,00", status: "Pago" },
]

const STATUS_STYLE: Record<string, string> = {
  Pago: "bg-emerald-500/15 text-emerald-300",
  Enviado: "bg-sky-500/15 text-sky-300",
  Pendente: "bg-amber-500/15 text-amber-300",
}

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0)

export function EcommerceDashboard() {
  const [period, setPeriod] = useState("Mensal")
  const [chartWidth, setChartWidth] = useState(420)
  const chartsRef = useRef<HTMLDivElement>(null)

  // The chart cards keep their 540:696 ratio; shrink them to fit narrow screens.
  useEffect(() => {
    const el = chartsRef.current
    if (!el) return
    const fit = () => setChartWidth(Math.max(240, Math.min(420, Math.floor(el.clientWidth))))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const revenue = REVENUE[period]
  const orders = ORDERS[period]

  return (
    <div className="min-h-screen bg-[#08101a] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-4 py-5 md:px-10">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/50">Painel da loja</p>
          <h1 className="text-xl font-medium">Visão geral de vendas</h1>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">Dados fictícios</span>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-10">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {KPIS.map((kpi) => (
            <div key={kpi.label} className="rounded-large border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-white/60">{kpi.label}</p>
              <p className="mt-2 text-2xl font-medium">{kpi.value}</p>
              <p className={`mt-2 text-xs ${kpi.up ? "text-emerald-300" : "text-rose-300"}`}>{kpi.delta} vs. período anterior</p>
            </div>
          ))}
        </section>

        <section ref={chartsRef} className="flex flex-wrap justify-center gap-6">
          <PeakChart
            width={chartWidth}
            title="Faturamento (mil R$)"
            caption="Soma do período selecionado"
            value={Number(sum(revenue.data).toFixed(1))}
            valueSuffix="mil"
            decimals={1}
            periods={PERIODS}
            period={period}
            onPeriodChange={setPeriod}
            data={revenue.data}
            labels={revenue.labels}
            formatValue={(v) => `R$ ${v.toFixed(1)} mil`}
          />
          <PeakChart
            width={chartWidth}
            accent="#2ec99a"
            title="Pedidos"
            caption="Total de pedidos no período"
            value={sum(orders.data)}
            valueSuffix=""
            decimals={0}
            updatedText="Atualizado há 5 min"
            periods={PERIODS}
            period={period}
            onPeriodChange={setPeriod}
            data={orders.data}
            labels={orders.labels}
            formatValue={(v) => `${Math.round(v)} pedidos`}
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-large border border-white/10 bg-white/[0.04] p-5 lg:col-span-3">
            <h2 className="mb-4 font-medium">Produtos mais vendidos</h2>
            <ul className="flex flex-col gap-4">
              {TOP_PRODUCTS.map((product) => (
                <li key={product.name}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span>{product.name}</span>
                    <span className="text-white/60">{product.units} un. · {product.revenue}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-[#4f8ef7]" style={{ width: `${product.share}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-large border border-white/10 bg-white/[0.04] p-5 lg:col-span-2">
            <h2 className="mb-4 font-medium">Pedidos recentes</h2>
            <ul className="flex flex-col divide-y divide-white/10">
              {RECENT_ORDERS.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p>{order.customer}</p>
                    <p className="text-xs text-white/50">{order.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[order.status]}`}>{order.status}</span>
                    <span className="whitespace-nowrap text-white/80">{order.total}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  )
}

export default EcommerceDashboard
