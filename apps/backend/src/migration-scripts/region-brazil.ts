import { MedusaContainer } from "@medusajs/framework";
import {
  ContainerRegistrationKeys,
  ModuleRegistrationName,
} from "@medusajs/framework/utils";
import {
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createTaxRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies";

// Placeholder values until real BRL prices are set in the admin.
const EUR_TO_BRL = 6;
const STANDARD_SHIPPING_BRL = 20;
const EXPRESS_SHIPPING_BRL = 40;

export default async function regionBrazil({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  );
  const pricingModuleService = container.resolve(
    ModuleRegistrationName.PRICING
  );

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.*"],
  });
  const store = stores[0];

  logger.info("Adding BRL and the pt-BR and en-US locales to the store...");
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        supported_currencies: [
          ...store.supported_currencies!.map((currency) => ({
            currency_code: currency!.currency_code,
            is_default: currency!.is_default,
          })),
          { currency_code: "brl" },
        ],
        supported_locales: [{ locale_code: "pt-BR" }, { locale_code: "en-US" }],
      },
    },
  });

  logger.info("Creating the Brazil region...");
  const { result: regions } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: "Brasil",
          currency_code: "brl",
          countries: ["br"],
          is_tax_inclusive: true,
          payment_providers: ["pp_system_default"],
          metadata: {
            ...DEFAULT_REGION_STORE_POLICIES,
            shipping_rate: STANDARD_SHIPPING_BRL,
          },
        },
      ],
    },
  });
  const region = regions[0];

  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: "br", provider_id: "tp_system" }],
  });

  logger.info("Adding Brazil to the shipping zones...");
  const [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
    {},
    { take: 1 }
  );
  const serviceZone = await fulfillmentModuleService.createServiceZones({
    name: "Brasil",
    fulfillment_set_id: fulfillmentSet.id,
    geo_zones: [{ country_code: "br", type: "country" }],
  });

  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  });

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
      { currency_code: "brl", amount },
      { region_id: region.id, amount },
    ],
    rules: [
      { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
      { attribute: "is_return", value: "false", operator: "eq" as const },
    ],
  });

  await createShippingOptionsWorkflow(container).run({
    input: [
      shippingOption(
        "Entrega Padrão",
        "Padrão",
        "Entrega padrão.",
        "standard-br",
        STANDARD_SHIPPING_BRL
      ),
      shippingOption(
        "Entrega Expressa",
        "Expressa",
        "Entrega expressa.",
        "express-br",
        EXPRESS_SHIPPING_BRL
      ),
    ],
  });

  logger.info("Adding BRL prices to the existing products...");
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: ["id", "price_set.id", "price_set.prices.*"],
  });

  for (const variant of variants) {
    const eurPrice = variant.price_set?.prices?.find(
      (price) => price?.currency_code === "eur"
    );
    if (!variant.price_set || !eurPrice) {
      continue;
    }

    await pricingModuleService.addPrices({
      priceSetId: variant.price_set.id,
      prices: [
        {
          currency_code: "brl",
          amount: Number(eurPrice.amount) * EUR_TO_BRL,
        },
      ],
    });
  }

  logger.info("Finished adding the Brazil region.");
}
