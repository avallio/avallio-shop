import { isLocale } from "@lib/i18n/config"
import { setRequestLocale } from "@lib/i18n/server"
import DocumentLang from "@modules/layout/components/document-lang"
import { notFound } from "next/navigation"

export default async function LocaleLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await props.params

  if (!isLocale(locale)) {
    notFound()
  }

  setRequestLocale(locale)

  return (
    <>
      <DocumentLang />
      {props.children}
    </>
  )
}
