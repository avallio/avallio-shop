"use client"

import { FormEvent, useState } from "react"

/** Formulário da seção Newsletter do tema. Sem cadastro de e-mail no backend: o envio só confirma na tela. */
export default function NewsletterForm({
  placeholder,
  buttonLabel,
  thanks,
  buttonStyle,
}: {
  placeholder: string
  buttonLabel: string
  thanks: string
  buttonStyle: React.CSSProperties
}) {
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setDone(true)
  }

  if (done) {
    return (
      <p className="mt-2 font-medium" role="status">
        {thanks}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="mt-2 flex w-full max-w-md flex-col gap-2 xsmall:flex-row">
      <input
        type="email"
        name="email"
        required
        placeholder={placeholder}
        className="h-11 flex-1 rounded-md border border-current/30 bg-transparent px-4 text-sm outline-none focus:border-current"
      />
      <button type="submit" className="inline-flex h-11 items-center justify-center px-6 text-sm font-medium" style={buttonStyle}>
        {buttonLabel}
      </button>
    </form>
  )
}
