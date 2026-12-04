import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"
import ThemaTemplateFrame from "@modules/thema/components/template-frame"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Return policy"),
    description: t("How to return items and get a refund."),
  }
}

export default async function ReturnsPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  setRequestLocale((await props.params).locale)
  const t = getT()
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)

  return (
    <ThemaTemplateFrame templateKey="page" countryCode={countryCode}>
      <PolicyPage title={t("Return policy")}>
        {current ? (
          <>
            <p>
              {t("You can return items within")}{" "}{current.returnWindowDays}{" "}{t("days of delivery. Items are returned by mail.")}
            </p>
            <p>
              {current.freeReturns
                ? t("Return shipping is free.")
                : t("Return shipping costs are paid by the customer.")}
            </p>
          </>
        ) : (
          <PoliciesUnavailable />
        )}
      </PolicyPage>
    </ThemaTemplateFrame>
  )
}
