"use client"

import { useT } from "@lib/i18n/client"
import { Heading, Text } from "@modules/common/components/ui"
import { FormEvent, useState } from "react"

/** Cadastro de e-mail. Ainda não há backend de newsletter: o envio só confirma na tela. */
const Newsletter = () => {
  const t = useT()
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setDone(true)
  }

  return (
    <div className="border-t border-ui-border-base">
      <div className="content-container flex flex-col items-center gap-4 py-16 text-center small:py-20">
        <Heading level="h2" className="text-2xl font-semibold small:text-3xl">
          {t("Get 10% off your first order")}
        </Heading>
        <Text className="max-w-lg text-ui-fg-subtle">
          {t("Subscribe to hear about launches and exclusive offers first.")}
        </Text>
        {done ? (
          <Text className="mt-2 font-medium text-ui-fg-base" role="status">
            {t("Thanks! Check your inbox for the coupon.")}
          </Text>
        ) : (
          <form
            onSubmit={submit}
            className="mt-2 flex w-full max-w-md flex-col gap-2 xsmall:flex-row"
          >
            <input
              type="email"
              name="email"
              required
              placeholder={t("Your e-mail")}
              className="h-11 flex-1 rounded-md border border-gray-300 bg-white px-4 text-sm outline-none focus:border-black"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-md bg-black px-6 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              {t("Subscribe")}
            </button>
          </form>
        )}
        <Text className="txt-compact-xsmall text-ui-fg-muted">
          {t("No spam. Unsubscribe anytime.")}
        </Text>
      </div>
    </div>
  )
}

export default Newsletter
