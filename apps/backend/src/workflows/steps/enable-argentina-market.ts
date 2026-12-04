import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
} from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createTaxRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import { DEFAULT_REGION_STORE_POLICIES } from "../../lib/region-store-policies"

// Provisional values. ARS moves fast, so set the real rate and shipping prices
// before launch, or set the ARS prices per product in the admin.
export const ARGENTINA_EUR_TO_ARS = 1500
export const ARGENTINA_STANDARD_SHIPPING_ARS = 15000
export const ARGENTINA_EXPRESS_SHIPPING_ARS = 30000

export type EnableArgentinaMarketResult = {
  created: boolean
}

/**
 * Turns on selling in Argentina: adds ARS and es-AR to the store, creates the
 * region, tax, shipping and ARS prices. It only adds records, so the Brazil
 * region and its prices are not changed. Does nothing if the region exists.
 */
export const enableArgentinaMarketStep = createStep(
  "enable-argentina-market",
  async (_input: void, { container }) => {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const fulfillmentModuleService = container.resolve(
      ModuleRegistrationName.FULFILLMENT
    )
    const pricingModuleService = container.resolve(
      ModuleRegistrationName.PRICING
    )

    const { data: existing } = await query.graph({
      entity: "region",
      fields: ["id"],
      filters: { countries: { iso_2: "ar" } },
    })
    if (existing.length) {
      return new StepResponse<EnableArgentinaMarketResult>({ created: false })
    }

    const { data: stores } = await query.graph({
      entity: "store",
      fields: ["id", "supported_currencies.*", "supported_locales.*"],
    })
    const store = stores[0]

    // updateStoresWorkflow replaces these lists, so the existing entries are kept.
    const currencies = store.supported_currencies!.map((currency) => ({
      currency_code: currency!.currency_code,
      is_default: currency!.is_default,
    }))
    const locales = store.supported_locales!.map(
      (locale) => locale!.locale_code
    )

    logger.info("Adding ARS and the es-AR locale to the store...")
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: currencies.some((c) => c.currency_code === "ars")
            ? currencies
            : [...currencies, { currency_code: "ars" }],
          supported_locales: (locales.includes("es-AR")
            ? locales
            : [...locales, "es-AR"]
          ).map((locale_code) => ({ locale_code })),
        },
      },
    })

    logger.info("Creating the Argentina region...")
    const { result: regions } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Argentina",
            currency_code: "ars",
            countries: ["ar"],
            is_tax_inclusive: true,
            payment_providers: ["pp_system_default"],
            metadata: {
              ...DEFAULT_REGION_STORE_POLICIES,
              shipping_rate: ARGENTINA_STANDARD_SHIPPING_ARS,
            },
          },
        ],
      },
    })
    const region = regions[0]

    await createTaxRegionsWorkflow(container).run({
      input: [{ country_code: "ar", provider_id: "tp_system" }],
    })

    logger.info("Adding Argentina to the shipping zones...")
    const [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
      {},
      { take: 1 }
    )
    const serviceZone = await fulfillmentModuleService.createServiceZones({
      name: "Argentina",
      fulfillment_set_id: fulfillmentSet.id,
      geo_zones: [{ country_code: "ar", type: "country" }],
    })

    const { data: shippingProfiles } = await query.graph({
      entity: "shipping_profile",
      fields: ["id"],
    })

    const shippingOption = (
      name: string,
      label: string,
      description: string,
      code: string,
      amount: number
    ) => ({
      name,
      price_type: "flat" as const,
      provider_id: "manual_manual",
      service_zone_id: serviceZone.id,
      shipping_profile_id: shippingProfiles[0].id,
      type: { label, description, code },
      prices: [
        { currency_code: "ars", amount },
        { region_id: region.id, amount },
      ],
      rules: [
        { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
        { attribute: "is_return", value: "false", operator: "eq" as const },
      ],
    })

    await createShippingOptionsWorkflow(container).run({
      input: [
        shippingOption(
          "Envío Estándar",
          "Estándar",
          "Envío estándar.",
          "standard-ar",
          ARGENTINA_STANDARD_SHIPPING_ARS
        ),
        shippingOption(
          "Envío Express",
          "Express",
          "Envío express.",
          "express-ar",
          ARGENTINA_EXPRESS_SHIPPING_ARS
        ),
      ],
    })

    logger.info("Adding ARS prices to the existing products...")
    const { data: variants } = await query.graph({
      entity: "product_variant",
      fields: ["id", "price_set.id", "price_set.prices.*"],
    })

    for (const variant of variants) {
      const eurPrice = variant.price_set?.prices?.find(
        (price) => price?.currency_code === "eur"
      )
      if (!variant.price_set || !eurPrice) {
        continue
      }

      await pricingModuleService.addPrices({
        priceSetId: variant.price_set.id,
        prices: [
          {
            currency_code: "ars",
            amount: Number(eurPrice.amount) * ARGENTINA_EUR_TO_ARS,
          },
        ],
      })
    }

    logger.info("Finished adding the Argentina region.")
    return new StepResponse<EnableArgentinaMarketResult>({ created: true })
  }
)
