import { SubscriberArgs, type SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Runs on the worker, outside the checkout. E-mail, NF-e and ERP integrations start here.
export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  logger.info(`Order placed: ${data.id}`)
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
