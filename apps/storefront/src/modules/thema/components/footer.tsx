import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { ThemaBlock, ThemaContent } from "../types"
import ThemaLink from "./thema-link"

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback)

/** Links com o mesmo título de coluna ficam juntos, na ordem em que cada coluna aparece no editor. */
function columns(blocks: ThemaBlock[]) {
  const out: { title: string; links: ThemaBlock[] }[] = []
  for (const block of blocks) {
    const title = str(block.settings.column)
    const col = out.find((c) => c.title === title)
    if (col) col.links.push(block)
    else out.push({ title, links: [block] })
  }
  return out
}

/** Rodapé desenhado pelo tema publicado: nome da loja, colunas de links e texto de direitos. */
export default function ThemaFooter({ theme }: { theme: ThemaContent }) {
  const section = theme.footer.find((s) => s.type === "footer")
  if (!section) {
    return null
  }
  const scheme = theme.colorSchemes.find((s) => s.id === section.settings.scheme) ?? theme.colorSchemes[0]
  const cols = columns(section.blocks.filter((b) => !b.hidden))

  return (
    <footer className="border-t border-ui-border-base w-full" style={{ backgroundColor: scheme?.bg, color: scheme?.text }}>
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 xsmall:flex-row items-start justify-between py-16">
          <LocalizedClientLink href="/" className="txt-compact-xlarge-plus uppercase">
            {str(theme.settings.storeName, "Avallio Shop")}
          </LocalizedClientLink>
          <div className="text-small-regular gap-10 md:gap-x-16 grid grid-cols-2 sm:grid-cols-3">
            {cols.map((col) => (
              <div key={col.title || "_"} className="flex flex-col gap-y-2">
                {col.title && <span className="txt-small-plus">{col.title}</span>}
                <ul className="grid grid-cols-1 gap-y-2 txt-small opacity-80">
                  {col.links.map((b) => (
                    <li key={b.id}>
                      <ThemaLink href={str(b.settings.link, "/")} className="hover:underline">
                        {str(b.settings.label)}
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
