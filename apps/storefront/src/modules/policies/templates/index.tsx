"use client"

import { useT } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0
    ? "Free"
    : convertToLocale({ amount: rate, currency_code: currencyCode })

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="content-container py-12 max-w-3xl" data-testid="policy-page">
    <h1 className="text-2xl-semi mb-8">{title}</h1>
    <div className="flex flex-col gap-6 text-base-regular text-ui-fg-base">
      {children}
    </div>
  </div>
)

export const PoliciesUnavailable = () => {
  const t = useT()
  return (
    <p className="text-ui-fg-subtle">
      {t("Policy details for this region haven't been published yet.")}
    </p>
  )
}

export const ShippingSummary = ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => {
  const t = useT()
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      <dt className="text-ui-fg-subtle">{t("Shipping rate")}</dt>
      <dd>{formatShippingRate(policies.shippingRate, currencyCode)}</dd>
      <dt className="text-ui-fg-subtle">{t("Processing time")}</dt>
      <dd>
        {formatDayRange(policies.handlingDays)} {t("business days")}
      </dd>
      <dt className="text-ui-fg-subtle">{t("Delivery time")}</dt>
      <dd>
        {formatDayRange(policies.transitDays)}{" "}
        {t("business days after dispatch")}
      </dd>
    </dl>
  )
}

export const PlaceholderNotice = () => {
  const t = useT()
  return (
    <p className="text-ui-fg-subtle" data-testid="policy-placeholder">
      {t(
        "This is placeholder content. Replace it with your store's own text before launch.",
      )}
    </p>
  )
}
