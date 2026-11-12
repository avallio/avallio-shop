"use client"

import { ChevronDownMini } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import React from "react"

const base =
  "checkout-field h-[58px] w-full rounded-lg border border-[#dedede] bg-[var(--field-bg)] text-[14px] text-[#111111] outline-none transition-colors focus:border-[#9a9a9a]"

/** Campos encostados dentro de um quadro único, como no checkout padrão. */
const groupedBase =
  "checkout-field !rounded-none !border-0 h-[56px] w-full bg-[var(--field-bg)] text-[14px] text-[#111111] outline-none transition-colors focus:bg-[#fafafa]"

export const FieldGroup = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={clx("flex flex-col divide-y divide-[#e6e6e6] overflow-hidden rounded-lg border border-[#dedede] bg-[var(--field-bg)]", className)}>
    {children}
  </div>
)

/** Linha de duas colunas dentro do quadro agrupado. */
export const FieldRow = ({ children, cols = "grid-cols-2" }: { children: React.ReactNode; cols?: string }) => (
  <div className={clx("grid divide-x divide-[#e6e6e6]", cols)}>{children}</div>
)

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="pointer-events-none absolute left-3.5 top-2 text-[12px] leading-none text-[#707070]">
    {children}
  </span>
)

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string
  icon?: React.ReactNode
  grouped?: boolean
}

/** Campo de texto com o rótulo pequeno dentro da caixa e o valor abaixo dele. */
export const Field = React.forwardRef<HTMLInputElement, FieldProps>(
  ({ label, icon, className, grouped, ...props }, ref) => (
    <label className={clx("relative block", className)}>
      <Label>{label}</Label>
      <input
        ref={ref}
        aria-label={label}
        className={clx(grouped ? groupedBase : base, "px-3.5 pt-5", { "pr-11": !!icon })}
        {...props}
      />
      {icon && (
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#707070]">
          {icon}
        </span>
      )}
    </label>
  )
)
Field.displayName = "Field"

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  grouped?: boolean
}

/** Seleção no mesmo estilo do campo de texto. */
export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, className, children, grouped, ...props }, ref) => (
    <label className={clx("relative block", className)}>
      <Label>{label}</Label>
      <select
        ref={ref}
        aria-label={label}
        className={clx(grouped ? groupedBase : base, "appearance-none px-3.5 pt-5 pr-10")}
        {...props}
      >
        {children}
      </select>
      <ChevronDownMini className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#707070]" />
    </label>
  )
)
SelectField.displayName = "SelectField"
