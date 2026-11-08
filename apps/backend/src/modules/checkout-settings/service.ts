import { Context } from "@medusajs/framework/types"
import {
  InjectManager,
  InjectTransactionManager,
  MedusaContext,
  MedusaService,
} from "@medusajs/framework/utils"
import CheckoutSetting from "./models/checkout-setting"

export type CheckoutSettingValues = Record<string, Record<string, unknown>>

class CheckoutSettingsModuleService extends MedusaService({
  CheckoutSetting,
}) {
  /** Grava tudo ou nada e devolve as linhas como estavam antes. */
  @InjectManager()
  async upsertValues(
    values: CheckoutSettingValues,
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.upsertValues_(values, sharedContext)
  }

  @InjectTransactionManager()
  protected async upsertValues_(
    values: CheckoutSettingValues,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const keys = Object.keys(values)
    const existing = await this.listCheckoutSettings(
      { key: keys },
      { take: null },
      sharedContext
    )
    // Recria em vez de atualizar: o update mescla colunas JSON e nunca removeria um campo.
    if (existing.length) {
      await this.deleteCheckoutSettings(
        existing.map((s) => s.id),
        sharedContext
      )
    }
    if (keys.length) {
      await this.createCheckoutSettings(
        keys.map((key) => ({ key, value: values[key] })),
        sharedContext
      )
    }
    return existing
  }
}

export default CheckoutSettingsModuleService
