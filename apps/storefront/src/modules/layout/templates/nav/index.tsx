import { getT } from "@lib/i18n/server"
import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { getActiveTheme } from "@lib/data/thema"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"
import AnnouncementBar from "@modules/thema/components/announcement-bar"
import ThemaLink from "@modules/thema/components/thema-link"
import type { ThemaContent } from "@modules/thema/types"

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback)

/** Faixas de aviso visíveis do grupo de cabeçalho do tema, na ordem do editor. */
function ThemaAnnouncements({ theme }: { theme: ThemaContent }) {
  return theme.header
    .filter((section) => section.type === "announcement-bar" && !section.hidden)
    .map((section) => {
      const scheme = theme.colorSchemes.find((s) => s.id === section.settings.scheme) ?? theme.colorSchemes[0]
      const items = section.blocks
        .filter((b) => !b.hidden)
        .map((b) => ({ id: b.id, text: str(b.settings.text), link: str(b.settings.link) }))
      return (
        <AnnouncementBar
          key={section.id}
          items={items}
          interval={typeof section.settings.interval === "number" ? section.settings.interval : 5}
          bg={scheme?.bg}
          color={scheme?.text}
        />
      )
    })
}

/** `theme` força um tema (a pré-visualização do editor usa o rascunho); sem ele vale o tema publicado, se ligado. */
export default async function Nav({ theme: override }: { theme?: ThemaContent } = {}) {
  const t = getT()
  const [regions, locales, currentLocale, theme] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    override ? Promise.resolve(override) : getActiveTheme(),
  ])

  // Sem tema ligado na loja, tudo segue como antes.
  const header = theme?.header.find((section) => section.type === "header")
  const scheme = header && theme ? theme.colorSchemes.find((s) => s.id === header.settings.scheme) ?? theme.colorSchemes[0] : undefined
  const storeName = theme ? str(theme.settings.storeName, "Avallio Shop") : "Avallio Shop"
  const logoLeft = header?.settings.logoPosition === "left"
  const sticky = header ? header.settings.sticky === true : true
  const showSearch = header ? header.settings.search !== false : true
  const menuLinks = header?.blocks.filter((b) => !b.hidden) ?? []

  const logo = (
    <LocalizedClientLink
      href="/"
      className="txt-compact-xlarge-plus hover:text-ui-fg-base uppercase"
      data-testid="nav-store-link"
    >
      {storeName}
    </LocalizedClientLink>
  )

  const links = menuLinks.length ? (
    <div className="hidden small:flex items-center gap-x-6 h-full">
      {menuLinks.map((b) => (
        <ThemaLink key={b.id} href={str(b.settings.link, "/")} className="hover:text-ui-fg-base">
          {str(b.settings.label)}
        </ThemaLink>
      ))}
    </div>
  ) : null

  return (
    <div className={`${sticky ? "sticky" : "relative"} top-0 inset-x-0 z-50 group`}>
      {theme && <ThemaAnnouncements theme={theme} />}
      <header
        className="relative h-16 mx-auto border-b duration-200 bg-white border-ui-border-base"
        style={scheme ? { backgroundColor: scheme.bg, color: scheme.text } : undefined}
      >
        <nav
          className="content-container txt-xsmall-plus text-ui-fg-subtle flex items-center justify-between w-full h-full text-small-regular"
          style={scheme ? { color: scheme.text } : undefined}
        >
          <div className="flex-1 basis-0 h-full flex items-center gap-x-6">
            <div className="h-full">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
            {logoLeft && logo}
            {links}
          </div>

          {!logoLeft && <div className="flex items-center h-full">{logo}</div>}

          <div className="flex items-center gap-x-6 h-full flex-1 basis-0 justify-end">
            {showSearch && <Search />}
            <div className="hidden small:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="hover:text-ui-fg-base"
                href="/account"
                data-testid="nav-account-link"
              >
                {t("Account")}
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-ui-fg-base flex gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  {t("Cart (0)")}
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
