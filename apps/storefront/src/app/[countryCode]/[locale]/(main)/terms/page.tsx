import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"
import ThemaTemplateFrame from "@modules/thema/components/template-frame"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Terms of service"),
    description: `${t("Terms that apply to purchases from")} ${STORE_NAME}.`,
  }
}

export default async function TermsPage(props: { params: Promise<{ locale: string; countryCode: string }> }) {
  const { locale, countryCode } = await props.params
  setRequestLocale(locale)
  const t = getT()
  return (
    <ThemaTemplateFrame templateKey="page" countryCode={countryCode}>
      <PolicyPage title={t("Terms of service")}>
        <PlaceholderNotice />
        <p>
          {t("By placing an order with")}{" "}{STORE_NAME}{" "}{t("you agree to these terms. Prices, product availability and shipping options are shown on the product pages and at checkout, and may change without notice.")}
        </p>
        <p>
          {t("Orders are confirmed by email once payment is received. Returns and refunds are handled according to our return policy.")}
        </p>
      </PolicyPage>
    </ThemaTemplateFrame>
  )
}
