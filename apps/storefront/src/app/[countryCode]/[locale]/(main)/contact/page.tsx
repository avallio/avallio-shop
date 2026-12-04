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
    title: t("Contact"),
    description: `${t("How to contact")} ${STORE_NAME}.`,
  }
}

export default async function ContactPage(props: { params: Promise<{ locale: string; countryCode: string }> }) {
  const { locale, countryCode } = await props.params
  setRequestLocale(locale)
  const t = getT()
  return (
    <ThemaTemplateFrame templateKey="page" countryCode={countryCode}>
      <PolicyPage title={t("Contact")}>
        <PlaceholderNotice />
        <p>
          {t("Questions about an order, shipping or returns? Contact")}{" "}{STORE_NAME}{" "}
          {t("customer service and include your order number.")}
        </p>
      </PolicyPage>
    </ThemaTemplateFrame>
  )
}
