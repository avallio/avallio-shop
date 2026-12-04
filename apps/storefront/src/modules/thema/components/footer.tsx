import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { ThemaBlock, ThemaContent, ThemaMenuItem } from "../types"
import ThemaLink from "./thema-link"

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback)

type FooterColumn = { title: string; links: ThemaMenuItem[] }

/**
 * Colunas do rodapé, na ordem dos blocos: um bloco "Menu" vira uma coluna com o nome e as páginas do menu;
 * blocos de link antigos continuam agrupados pelo título da coluna.
 */
function footerColumns(theme: ThemaContent, blocks: ThemaBlock[]): FooterColumn[] {
  const out: { source: "menu" | "link"; title: string; links: ThemaMenuItem[] }[] = []
  for (const block of blocks) {
    if (block.type === "footer-menu") {
      const menu = (theme.menus ?? []).find((m) => m.id === str(block.settings.menu))
      if (menu) out.push({ source: "menu", title: menu.name, links: menu.items })
      continue
    }
    const title = str(block.settings.column)
    const link = { id: block.id, label: str(block.settings.label), link: str(block.settings.link, "/") }
    const col = out.find((c) => c.source === "link" && c.title === title)
    if (col) col.links.push(link)
    else out.push({ source: "link", title, links: [link] })
  }
  return out
}

/** Rodapé desenhado pelo tema publicado: nome da loja, colunas de menus e texto de direitos. */
export default function ThemaFooter({ theme, storeName }: { theme: ThemaContent; storeName: string }) {
  const section = theme.footer.find((s) => s.type === "footer")
  if (!section) {
    return null
  }
  const scheme = theme.colorSchemes.find((s) => s.id === section.settings.scheme) ?? theme.colorSchemes[0]
  const cols = footerColumns(theme, section.blocks.filter((b) => !b.hidden))

  return (
    <footer className="border-t border-ui-border-base w-full" style={{ backgroundColor: scheme?.bg, color: scheme?.text }}>
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 xsmall:flex-row items-start justify-between py-16">
          <LocalizedClientLink href="/" className="txt-compact-xlarge-plus uppercase">
            {storeName}
          </LocalizedClientLink>
          <div className="text-small-regular gap-10 md:gap-x-16 grid grid-cols-2 sm:grid-cols-3">
            {cols.map((col) => (
              <div key={col.title || "_"} className="flex flex-col gap-y-2">
                {col.title && <span className="txt-small-plus">{col.title}</span>}
                <ul className="grid grid-cols-1 gap-y-2 txt-small opacity-80">
                  {col.links.map((item) => (
                    <li key={item.id}>
                      <ThemaLink href={item.link || "/"} className="hover:underline">
                        {item.label}
                      </ThemaLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mb-16 txt-compact-small opacity-70">{str(section.settings.copyright)}</p>
      </div>
    </footer>
  )
}
