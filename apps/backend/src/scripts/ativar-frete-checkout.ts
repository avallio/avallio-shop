/**
 * Liga as opções de frete em Regras do checkout (checkout-rules-settings:v1), mantendo o resto.
 * Por padrão só mostra o que mudaria; para gravar:
 *
 *   APPLY=1 npx medusa exec ./src/scripts/ativar-frete-checkout.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { upsertCheckoutSettingsWorkflow } from "../workflows/upsert-checkout-settings"
import { CHECKOUT_SETTINGS_MODULE } from "../modules/checkout-settings"
import CheckoutSettingsModuleService from "../modules/checkout-settings/service"

const KEY = "checkout-rules-settings:v1"

const FRETE_LIGADO = {
  showShippingCalcInCart: true,
  showOriginalFreeShipping: true,
  deliveryInDays: true,
  businessDays: true,
  showDeliveryDateOnThankYou: true,
}

export default async function ativarFreteCheckout({ container }: ExecArgs) {
  const service = container.resolve<CheckoutSettingsModuleService>(CHECKOUT_SETTINGS_MODULE)
  const [row] = await service.listCheckoutSettings({ key: KEY }, { take: 1 })
  const atual = (row?.value ?? {}) as Record<string, unknown>
  const novo = { ...atual, ...FRETE_LIGADO }

  const mudancas = Object.keys(FRETE_LIGADO).filter((k) => atual[k] !== FRETE_LIGADO[k as keyof typeof FRETE_LIGADO])
  console.log(`Mudanças em ${KEY}:`, mudancas.map((k) => `${k}: ${String(atual[k])} -> true`))

  if (process.env.APPLY !== "1") {
    console.log("Modo somente leitura. Use APPLY=1 para gravar.")
    return
  }

  await upsertCheckoutSettingsWorkflow(container).run({ input: { [KEY]: novo } })
  console.log("Gravado.")
}
