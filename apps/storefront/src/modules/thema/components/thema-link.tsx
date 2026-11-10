import type { CSSProperties, ReactNode } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Link vindo do tema: caminho interno ganha país e idioma; http, mailto e tel (já validados no backend) vão como estão. */
export default function ThemaLink({
  href,
  className,
  style,
  children,
}: {
  href: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  if (href.startsWith("/")) {
    return (
      <LocalizedClientLink href={href} className={className} style={style}>
        {children}
      </LocalizedClientLink>
    )
  }
  return (
    <a href={href || "#"} className={className} style={style}>
      {children}
    </a>
  )
}
