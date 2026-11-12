"use client"

import { useT } from "@lib/i18n/client"
import { applyPromotions } from "@lib/data/cart"
import { XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import React, { useState, useTransition } from "react"
import ErrorMessage from "../error-message"

type CouponProps = {
  cart: HttpTypes.StoreCart
}

const Coupon: React.FC<CouponProps> = ({ cart }) => {
  const t = useT()
  const [code, setCode] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [pending, startTransition] = useTransition()

  const { promotions = [] } = cart
  const codes = promotions.filter((p) => p.code).map((p) => p.code!)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next = code.trim()
    if (!next) return
    setErrorMessage("")
    startTransition(async () => {
      try {
        await applyPromotions([...codes, next])
        setCode("")
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : String(err))
      }
    })
  }

  const remove = (toRemove: string) =>
    startTransition(async () => {
      await applyPromotions(codes.filter((c) => c !== toRemove))
    })

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} className="flex gap-2">
        <input
          id="promotion-input"
          name="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t("Discount code")}
          aria-label={t("Discount code")}
          className="checkout-field h-12 min-w-0 flex-1 rounded-lg border border-[#dedede] bg-white px-3.5 text-[14px] outline-none placeholder:text-[#707070] focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
          data-testid="discount-input"
        />
        <button
          type="submit"
          disabled={pending || !code.trim()}
          className="checkout-field h-12 rounded-lg bg-[var(--coupon-bg)] px-4 text-[14px] font-medium text-[var(--coupon-text)] transition-colors enabled:hover:opacity-80 disabled:opacity-70"
          data-testid="discount-apply-button"
        >
          {t("Apply")}
        </button>
      </form>
      <ErrorMessage error={errorMessage} data-testid="discount-error-message" />

      {promotions.length > 0 && (
        <ul className="flex flex-wrap gap-2" data-testid="discount-row">
          {promotions.map((promotion) => (
            <li
              key={promotion.id}
              className="flex items-center gap-1 rounded-md bg-[#e8e8e8] px-2 py-1 text-[12px] font-medium uppercase"
            >
              <span data-testid="discount-code">{promotion.code}</span>
              {!promotion.is_automatic && promotion.code && (
                <button
                  type="button"
                  onClick={() => remove(promotion.code!)}
                  className="text-[#707070] hover:text-[#111111]"
                  aria-label={t("Remove discount code from order")}
                  data-testid="remove-discount-button"
                >
                  <XMark />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Coupon
