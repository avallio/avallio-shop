"use client"

import { useT } from "@lib/i18n/client"
import { Badge } from "@modules/common/components/ui"

const PaymentTest = ({ className }: { className?: string }) => {
  const t = useT()
  return (
    <Badge color="orange" className={className}>
      <span className="font-semibold">{t("Attention:")}</span>{" "}{t("For testing purposes only.")}
    </Badge>
  )
}

export default PaymentTest
