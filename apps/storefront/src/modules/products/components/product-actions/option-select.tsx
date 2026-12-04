"use client"

import { useT } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  name: string
  disabled: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  name,
  "data-testid": dataTestId,
  disabled,
}) => {
  const t = useT()
  const filteredOptions = (option.values ?? []).map((v) => v.value)

  const translatedTitle = t(title) || title

  return (
    <fieldset className="flex flex-col gap-y-3" disabled={disabled}>
      <legend className="text-sm mb-3">{t("Select")} {translatedTitle}</legend>
      <div
        className="flex flex-wrap justify-between gap-2"
        data-testid={dataTestId}
      >
        {filteredOptions.map((v) => {
          const id = `${name}-${v}`.replace(/[^A-Za-z0-9_-]/g, "-")
          return (
            <div key={v} className="flex-1">
              <input
                type="radio"
                id={id}
                name={name}
                value={v}
                checked={v === current}
                onChange={() => updateOption(option.id, v)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={clx(
                  "flex items-center justify-center cursor-pointer border text-small-regular min-h-11 rounded-rounded px-3 py-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-disabled:cursor-not-allowed select-none",
                  {
                    "border-black bg-black text-white font-medium shadow-xs":
                      v === current,
                    "border-ui-border-base bg-ui-bg-subtle text-ui-fg-base hover:border-black/50 hover:bg-white":
                      v !== current,
                  }
                )}
                data-testid="option-button"
              >
                {t(v) || v}
              </label>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export default OptionSelect
