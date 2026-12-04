"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import { useParams, useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

/** Busca do cabeçalho vitrine: envia o termo para a página de pesquisa da loja. */
export default function VitrineSearch({ placeholder }: { placeholder: string }) {
  const router = useRouter()
  const { countryCode, locale } = useParams<{ countryCode: string; locale: string }>()
  const [query, setQuery] = useState("")

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const term = query.trim()
    if (!term) {
      return
    }
    router.push(`/${countryCode}/${locale}/search?q=${encodeURIComponent(term)}`)
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="flex items-center w-full h-11 px-5 rounded-xl bg-[#F2F2F2]"
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="txt-medium w-full bg-transparent outline-none placeholder:text-ui-fg-muted"
        data-testid="nav-search-input"
      />
      <button type="submit" aria-label={placeholder} className="shrink-0 ml-3 text-[var(--vitrine-accent)]">
        <MagnifyingGlass />
      </button>
    </form>
  )
}
