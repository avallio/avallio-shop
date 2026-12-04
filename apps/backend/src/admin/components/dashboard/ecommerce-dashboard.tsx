"use client"

import { useEffect, useRef, useState } from "react"
import { PeakChart } from "./peak-chart"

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

interface KpiItem {
  label: string
  value: string
  delta: string
  up: boolean
  secondary?: string
}

const INITIAL_KPIS: KpiItem[] = [
  { label: "Receita Total", value: "R$ 302.700", delta: "+12,4%", up: true, secondary: "vs. mês anterior" },
  { label: "Pedidos", value: "1.234", delta: "+8,1%", up: true, secondary: "vs. mês anterior" },
  { label: "Ticket Médio", value: "R$ 245,30", delta: "-2,3%", up: false, secondary: "vs. mês anterior" },
  { label: "Pedidos Pendentes", value: "27", delta: "+3", up: false, secondary: "aguardando ação" },
  { label: "Clientes", value: "860", delta: "+5,2%", up: true, secondary: "cadastrados" },
  { label: "Taxa de Cancelamento", value: "2,1%", delta: "-0,3 p.p.", up: true, secondary: "dos pedidos" },
]

const TOP_PRODUCTS = [
  { name: "Tênis Runner Pro", units: 214, revenue: "R$ 42.780", share: 100 },
  { name: "Mochila Urbana 20L", units: 158, revenue: "R$ 25.280", share: 74 },
  { name: "Fone Bluetooth Lite", units: 131, revenue: "R$ 18.340", share: 61 },
  { name: "Camiseta Algodão Básica", units: 297, revenue: "R$ 14.850", share: 48 },
  { name: "Relógio Minimal Prata", units: 64, revenue: "R$ 12.160", share: 36 },
]

const RECENT_ORDERS = [
  { id: "#10482", customer: "Ana Souza", total: "R$ 329,90", status: "Pago", time: "Há 12 min" },
  { id: "#10481", customer: "Bruno Lima", total: "R$ 119,90", status: "Enviado", time: "Há 35 min" },
  { id: "#10480", customer: "Carla Mendes", total: "R$ 574,50", status: "Pendente", time: "Há 1h" },
  { id: "#10479", customer: "Diego Alves", total: "R$ 89,90", status: "Enviado", time: "Há 2h" },
  { id: "#10478", customer: "Elisa Rocha", total: "R$ 249,00", status: "Pago", time: "Há 3h" },
]

const STATUS_STYLE: Record<string, string> = {
  Pago: "bg-emerald-500/15 text-emerald-300",
  Enviado: "bg-sky-500/15 text-sky-300",
  Pendente: "bg-amber-500/15 text-amber-300",
  completed: "bg-emerald-500/15 text-emerald-300",
  pending: "bg-amber-500/15 text-amber-300",
}

// Estilo visual e atmosfera azul-marinho dos cards originais
const GLOW_BACKGROUND =
  "radial-gradient(120% 90% at 50% 100%, #1678ff 0%, #0b3b8a 35%, #000d1e 70%, #08101a 100%)"

function KpiCard({ label, value, delta, up, secondary }: KpiItem) {
  return (
    <div
      className="rounded-[12px] border border-[rgba(140,170,230,0.14)] p-5 shadow-[0_18px_40px_-16px_rgba(22,120,255,0.55)] transition-all hover:scale-[1.01]"
      style={{ background: GLOW_BACKGROUND }}
    >
      <p className="text-sm text-[#99a3b6]">{label}</p>
      <p className="mt-2 text-2xl font-medium text-white">{value}</p>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className={up ? "text-[#93cfa2]" : "text-[#f08a8a]"}>{delta}</span>
        {secondary && <span className="text-[#8190ab]">{secondary}</span>}
      </div>
    </div>
  )
}

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0)

export function EcommerceDashboard() {
  const [period, setPeriod] = useState("Mensal")
  const [chartWidth, setChartWidth] = useState(420)
  const [kpis, setKpis] = useState<KpiItem[]>(INITIAL_KPIS)
  const [ordersList, setOrdersList] = useState(RECENT_ORDERS)
  const chartsRef = useRef<HTMLDivElement>(null)

  // Tenta sincronizar com a API real do Avallio se disponível
  useEffect(() => {
    fetch("/admin/dashboard-metrics")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json || json.fallback || !json.metrics) return

        const m = json.metrics
        const formatMoney = (val: number) =>
          val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

        const orderCount = m.orderCount || 0
        const canceledRate = orderCount > 0 ? ((m.canceledOrdersCount || 0) / orderCount) * 100 : 0

        setKpis([
          {
            label: "Receita Total",
            value: formatMoney(m.totalRevenue || 0),
            delta: `${m.paidOrdersCount || 0} pagos`,
            up: true,
            secondary: "registrada",
          },
          {
            label: "Pedidos",
            value: String(orderCount),
            delta: `${m.productCount || 0} produtos`,
            up: true,
            secondary: "no total",
          },
          {
            label: "Ticket Médio",
            value: formatMoney(m.averageOrderValue || 0),
            delta: "Base real",
            up: true,
            secondary: "por pedido",
          },
          {
            label: "Pedidos Pendentes",
            value: String(m.pendingOrdersCount || 0),
            delta: (m.pendingOrdersCount || 0) > 0 ? "Requer ação" : "Em dia",
            up: (m.pendingOrdersCount || 0) === 0,
            secondary: "aguardando ação",
          },
          {
            label: "Clientes",
            value: String(m.customerCount || 0),
            delta: "Base real",
            up: true,
            secondary: "cadastrados",
          },
          {
            label: "Taxa de Cancelamento",
            value: `${canceledRate.toFixed(1).replace(".", ",")}%`,
            delta: `${m.canceledOrdersCount || 0} cancelados`,
            up: canceledRate === 0,
            secondary: "dos pedidos",
          },
        ])

        if (json.recentOrders && json.recentOrders.length > 0) {
          setOrdersList(
            json.recentOrders.map((o: any) => ({
              id: o.id,
              customer: o.customer,
              total: typeof o.total === "number" ? formatMoney(o.total) : `R$ ${o.total}`,
              status: o.status === "completed" ? "Pago" : o.status === "pending" ? "Pendente" : "Enviado",
              time: "Recente",
            }))
          )
        }
      })
      .catch(() => {})
  }, [])

  // Responsividade do gráfico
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
    <div className="rounded-[12px] bg-ui-bg-base text-ui-fg-base">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ui-border-base px-4 py-5 md:px-10">
        <div>
          <p className="text-xs uppercase tracking-widest text-ui-fg-muted">Painel Avallio Shop</p>
          <h1 className="text-xl font-medium">Dashboard Geral de Vendas</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-[12px] bg-emerald-500 animate-pulse" />
          <span className="rounded-[12px] bg-ui-bg-subtle px-3 py-1 text-xs text-ui-fg-subtle">
            Loja Online Ativa
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:px-10">
        {/* Linha dos 4 Cards KPI modelo Ecommerce */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} />
          ))}
        </section>

        {/* Gráficos de Vendas e Pedidos (Visual PeakChart idêntico) */}
        <section ref={chartsRef} className="flex flex-wrap justify-center gap-6">
          <PeakChart
            width={chartWidth}
            title="Receita / Faturamento (mil R$)"
            caption="Volume financeiro do período selecionado"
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
            title="Pedidos Concluídos"
            caption="Total de pedidos faturados no período"
            value={sum(orders.data)}
            valueSuffix=""
            decimals={0}
            updatedText="Atualizado agora"
            periods={PERIODS}
            period={period}
            onPeriodChange={setPeriod}
            data={orders.data}
            labels={orders.labels}
            formatValue={(v) => `${Math.round(v)} pedidos`}
          />
        </section>

        {/* Produtos Campeões de Venda e Pedidos Recentes */}
        <section className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-[12px] border border-ui-border-base bg-ui-bg-component p-5 lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-medium">Produtos Mais Vendidos (Top Conversão)</h2>
              <span className="text-xs text-ui-fg-muted">Últimos 30 dias</span>
            </div>
            <ul className="flex flex-col gap-4">
              {TOP_PRODUCTS.map((product) => (
                <li key={product.name}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-ui-fg-base">{product.name}</span>
                    <span className="text-ui-fg-subtle">{product.units} un. · {product.revenue}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-[12px] bg-ui-bg-subtle">
                    <div className="h-full rounded-[12px] bg-[#4f8ef7]" style={{ width: `${product.share}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[12px] border border-ui-border-base bg-ui-bg-component p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-medium">Pedidos Recentes na Loja</h2>
              <span className="text-xs text-ui-fg-muted">Tempo real</span>
            </div>
            <ul className="flex flex-col divide-y divide-ui-border-base">
              {ordersList.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-ui-fg-base">{order.customer}</p>
                    <p className="text-xs text-ui-fg-muted">{order.id} {order.time ? `· ${order.time}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-[12px] px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[order.status] || "bg-ui-bg-subtle text-ui-fg-subtle"}`}>
                      {order.status}
                    </span>
                    <span className="whitespace-nowrap font-medium text-ui-fg-base">{order.total}</span>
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
