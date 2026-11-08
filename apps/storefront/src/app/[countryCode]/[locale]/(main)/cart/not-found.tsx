"use client"

import { useT } from "@lib/i18n/client"

import InteractiveLink from "@modules/common/components/interactive-link"

export default function NotFound() {
  const t = useT()
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">{t("Page not found")}</h1>
      <p className="text-small-regular text-ui-fg-base">
        {t("The cart you tried to access does not exist. Clear your cookies and try again.")}
      </p>
      <InteractiveLink href="/">{t("Go to frontpage")}</InteractiveLink>
    </div>
  )
}
