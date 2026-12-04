import { retrieveCustomer } from "@lib/data/customer"
import { MagnifyingGlass } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import ThemaLink from "@modules/thema/components/thema-link"
import type { ThemaColorScheme, ThemaContent, ThemaSection } from "@modules/thema/types"
import { CSSProperties, ReactNode, Suspense } from "react"
import VitrineAccountMenu from "./vitrine-account-menu"
import VitrineSearch from "./vitrine-search"
import { str } from "./thema-announcements"

type Props = {
  theme: ThemaContent
  header: ThemaSection
  scheme?: ThemaColorScheme
  storeName: string
  sideMenu: ReactNode
}

/** Cabeçalho do modelo Vitrine: logo, busca, conta, rastreio e carrinho na linha de cima; categorias embaixo. */
export default async function VitrineHeader({ theme, header, scheme, storeName, sideMenu }: Props) {
  const customer = await retrieveCustomer("first_name").catch(() => null)

  const logoImage = str(header.settings.logoImage)
  const searchPlaceholder = str(theme.copy.searchPlaceholder, "O que você está buscando?")
  const showSearch = header.settings.search !== false
  const menuLinks = header.blocks.filter((b) => !b.hidden)

  return (
    <header
      className="relative border-b border-ui-border-base"
      style={
        scheme
          ? ({ backgroundColor: scheme.bg, color: scheme.text, "--vitrine-accent": scheme.accent } as CSSProperties)
          : undefined
      }
    >
      <div className="content-container flex items-center gap-x-8 h-[72px]">
        <div className="flex items-center gap-x-4 shrink-0">
          <div className="small:hidden">{sideMenu}</div>
          <LocalizedClientLink
            href="/"
            className="text-[28px] font-bold tracking-tight text-[var(--vitrine-accent)] hover:opacity-80"
            data-testid="nav-store-link"
          >
            {logoImage ? (
              // eslint-disable-next-line @next/next/no-img-element -- o logo é uma data URL enviada no editor do tema
              <img src={logoImage} alt={storeName} className="h-10 w-auto max-w-[180px] object-contain" />
            ) : (
              storeName
            )}
          </LocalizedClientLink>
        </div>

        {showSearch && (
          <div className="hidden small:flex flex-1 max-w-[680px] mx-auto">
            <VitrineSearch placeholder={searchPlaceholder} />
          </div>
        )}

        <div className="flex items-center gap-x-6 ml-auto shrink-0 text-[15px]">
          <div className="flex small:hidden items-center gap-x-5" data-testid="nav-mobile-icons">
            <LocalizedClientLink href="/search" aria-label="Buscar" className="hover:text-[var(--vitrine-accent)]">
              <MagnifyingGlass />
            </LocalizedClientLink>
            <LocalizedClientLink href="/account" aria-label="Minha conta" className="hover:text-[var(--vitrine-accent)]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
            </LocalizedClientLink>
            <Suspense fallback={null}>
              <CartButton />
            </Suspense>
          </div>

          <div className="hidden small:flex flex-col items-start leading-tight">
            <LocalizedClientLink href="/account" className="text-[var(--vitrine-accent)] hover:underline" data-testid="nav-account-link">
              {customer ? `Olá, ${customer.first_name ?? ""}` : "Entrar / Cadastrar"}
            </LocalizedClientLink>
            <VitrineAccountMenu label="Minha conta" />
          </div>

          <LocalizedClientLink
            href="/account/orders"
            className="hidden small:flex items-center gap-x-2 hover:text-[var(--vitrine-accent)]"
            data-testid="nav-track-order-link"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z" />
              <circle cx="6" cy="17.5" r="1.8" />
              <circle cx="17" cy="17.5" r="1.8" />
            </svg>
            Rastrear pedido
          </LocalizedClientLink>

          <div className="hidden small:flex items-center gap-x-2 pl-6 h-8 border-l border-ui-border-base hover:text-[var(--vitrine-accent)]">
            <Suspense
              fallback={
                <LocalizedClientLink href="/cart" className="flex items-center gap-x-2" data-testid="nav-cart-link">
                  Carrinho
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
            <span className="hidden small:inline">Carrinho</span>
          </div>
        </div>
      </div>

      {menuLinks.length > 0 && (
        <nav className="hidden small:block border-t border-ui-border-base">
          <div className="content-container flex items-center justify-center gap-x-10 h-12 text-[15px] text-ui-fg-subtle">
            {menuLinks.map((b) => (
              <ThemaLink key={b.id} href={str(b.settings.link, "/")} className="hover:text-[var(--vitrine-accent)]">
                {str(b.settings.label)}
              </ThemaLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
