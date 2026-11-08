import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"
import { Suspense } from "react"

import VerifyAccount from "@modules/account/components/verify-account"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Verify your email"),
    description: t("Verify your email address to complete your registration."),
  }
}

export default async function VerifyAccountPage(props: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await props.params).locale)
  const t = getT()
  return (
    <div className="w-full flex justify-center px-8 py-12">
      <Suspense
        fallback={
          <p className="text-base-regular text-ui-fg-base">
            {t("Verifying your email...")}
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
