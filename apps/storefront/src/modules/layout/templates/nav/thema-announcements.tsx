import AnnouncementBar from "@modules/thema/components/announcement-bar"
import type { ThemaContent } from "@modules/thema/types"

export const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback)

/** Faixas de aviso visíveis do grupo de cabeçalho do tema, na ordem do editor. */
export default function ThemaAnnouncements({ theme }: { theme: ThemaContent }) {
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
