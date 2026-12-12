import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { Metadata } from "next"

import { getActiveTheme } from "@lib/data/thema"
import LoginTemplate from "@modules/account/templates/login-template"
import ThemaTemplateFrame from "@modules/thema/components/template-frame"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Sign in"),
    description: t("Sign in to your Avallio Shop account."),
  }
}

export default async function Login(props: { params: Promise<{ locale: string; countryCode: string }> }) {
  const { locale, countryCode } = await props.params
  setRequestLocale(locale)
  const theme = await getActiveTheme()
  // Com o topo do login no tema, ele substitui o cabeçalho fixo do formulário.
  const themed = Boolean(theme?.templates.login?.some((section) => section.type === "login-intro"))

  return (
    <ThemaTemplateFrame templateKey="login" countryCode={countryCode}>
      <LoginTemplate themed={themed} />
    </ThemaTemplateFrame>
  )
}
