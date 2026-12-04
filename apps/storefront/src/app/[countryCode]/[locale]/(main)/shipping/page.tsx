import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import {
  PoliciesUnavailable,
  PolicyPage,
  ShippingSummary,
} from "@modules/policies/templates"
import ThemaTemplateFrame from "@modules/thema/components/template-frame"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Shipping information"),
    description: t("Shipping rates and delivery times."),
  }
}

export default async function ShippingPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  setRequestLocale((await props.params).locale)
  const t = getT()
  const { countryCode } = await props.params
  const { current, currencyCode } = await getStorePolicies(countryCode)

  return (
    <ThemaTemplateFrame templateKey="page" countryCode={countryCode}>
      <PolicyPage title={t("Shipping information")}>
        {current ? (
          <>
            <p>
              {t("Orders to")}{" "}{countryCode.toUpperCase()}{" "}{t("ship with the following rates and delivery times.")}
            </p>
            <ShippingSummary policies={current} currencyCode={currencyCode} />
            <p className="text-ui-fg-subtle">
              {t("Available shipping methods and final costs are shown at checkout.")}
            </p>
          </>
        ) : (
          <PoliciesUnavailable />
        )}
      </PolicyPage>
    </ThemaTemplateFrame>
  )
}
