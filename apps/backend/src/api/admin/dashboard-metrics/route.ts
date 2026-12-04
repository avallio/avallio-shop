import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const orderService = req.scope.resolve(Modules.ORDER)
    const productService = req.scope.resolve(Modules.PRODUCT)
    const customerService = req.scope.resolve(Modules.CUSTOMER)

    // Buscar pedidos recentes (até 500) para cálculo fiel de receita e ticket médio
    const [orders, orderCount] = await orderService.listAndCountOrders(
      {},
      {
        take: 500,
        order: { created_at: "DESC" },
      }
    )

    // Buscar contagem de produtos e clientes
    const [, productCount] = await productService.listAndCountProducts({}, { take: 1 })
    const [, customerCount] = await customerService.listAndCountCustomers({}, { take: 1 })
    const countByStatus = async (status: "pending" | "canceled") => {
      const { metadata } = await query.graph({
        entity: "order",
        fields: ["id"],
        filters: { status },
        pagination: { take: 1, skip: 0 },
      })
      return metadata?.count ?? 0
    }
    const [pendingOrdersCount, canceledOrdersCount] = await Promise.all([
      countByStatus("pending"),
      countByStatus("canceled"),
    ])

    // Calcular métricas apenas sobre pedidos válidos (exclui cancelados e rascunhos)
    let totalRevenue = 0
    let paidOrdersCount = 0

    orders.forEach((order: any) => {
      if (order.status === "canceled" || order.status === "draft") {
        return
      }
      const total = Number(order.total ?? 0)
      totalRevenue += total
      paidOrdersCount++
    })

    const averageOrderValue = paidOrdersCount > 0 ? totalRevenue / paidOrdersCount : 0

    res.status(200).json({
      metrics: {
        totalRevenue,
        orderCount,
        paidOrdersCount,
        productCount,
        customerCount,
        averageOrderValue,
        pendingOrdersCount,
        canceledOrdersCount,
      },
      recentOrders: orders.slice(0, 6).map((o: any) => ({
        id: o.display_id ? `#${o.display_id}` : o.id.slice(-6),
        customer: o.email || "Cliente",
        total: o.total,
        currency_code: o.currency_code || "BRL",
        status: o.status,
        created_at: o.created_at,
      })),
    })
  } catch (error: any) {
    res.status(200).json({
      fallback: true,
      error: error?.message,
    })
  }
}
