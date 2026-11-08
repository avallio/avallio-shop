import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { PlaceholderNotice, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Privacy policy"),
    description: `${t("How")} ${STORE_NAME} ${t("collects and uses personal data.")}`,
  }
}

export default async function PrivacyPage(props: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await props.params).locale)
  const t = getT()
  return (
    <PolicyPage title={t("Privacy policy")}>
      <PlaceholderNotice />
      <p>
        {STORE_NAME}{" "}{t("collects the information you provide at checkout, such as your name, email address and shipping address, to process and deliver your order.")}
      </p>
      <p>
        {t("Payment details are handled by our payment provider and are not stored by the store. Cookies are used to keep your cart and sign-in session.")}
      </p>
    </PolicyPage>
  )
}
