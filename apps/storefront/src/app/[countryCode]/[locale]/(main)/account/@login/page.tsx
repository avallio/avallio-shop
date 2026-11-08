import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Sign in"),
    description: t("Sign in to your Avallio Shop account."),
  }
}

export default async function Login(props: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await props.params).locale)
  return <LoginTemplate />
}
