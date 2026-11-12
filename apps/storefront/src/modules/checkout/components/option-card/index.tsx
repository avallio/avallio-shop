"use client"

import { clx } from "@modules/common/components/ui"
import React from "react"

type OptionCardProps = {
  selected: boolean
  onSelect: () => void
  disabled?: boolean
  children: React.ReactNode
  trailing?: React.ReactNode
  className?: string
  "data-testid"?: string
}

/** Opção de rádio em formato de cartão (frete, pagamento, faturamento). */
const OptionCard = ({
  selected,
  onSelect,
  disabled,
  children,
  trailing,
  className,
  "data-testid": testId,
}: OptionCardProps) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    disabled={disabled}
    onClick={onSelect}
    data-testid={testId}
    className={clx(
      "checkout-field flex w-full items-center gap-3 rounded-lg border px-4 py-3.5 text-left text-[14px] text-[#111111] transition-colors disabled:cursor-not-allowed disabled:opacity-50",
      selected
        ? "border-[var(--checkout-accent)] bg-[var(--checkout-accent-soft)] ring-1 ring-[var(--checkout-accent)]"
        : "border-[#dedede] bg-white hover:border-[#9a9a9a]",
      className
    )}
  >
    <span
      aria-hidden
      className={clx(
        "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors",
        selected ? "border-[var(--checkout-accent)]" : "border-[#bdbdbd]"
      )}
    >
      {selected && <span className="h-2.5 w-2.5 rounded-full bg-[var(--checkout-accent)]" />}
    </span>
    <span className="flex min-w-0 flex-1 flex-col">{children}</span>
    {trailing && <span className="shrink-0">{trailing}</span>}
  </button>
)

export default OptionCard
