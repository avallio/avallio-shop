import { getActiveTheme } from "@lib/data/thema"
import { getBaseURL } from "@lib/util/env"
import { createHash } from "crypto"
import { Metadata } from "next"
import "styles/globals.css"

/**
 * O favicon vem do tema publicado (campo "Favicon" em Logo e nome), servido em /api/tema-favicon.
 * O ?v= muda com o conteúdo, então o navegador não usa o ícone antigo do cache.
 */
export async function generateMetadata(): Promise<Metadata> {
  const theme = await getActiveTheme().catch(() => null)
  const favicon = theme?.settings.favicon

  return {
    metadataBase: new URL(getBaseURL()),
    title: {
      default: "Avallio Shop",
      template: "%s | Avallio Shop",
    },
    description: "Avallio Shop - Loja Virtual",
    ...(typeof favicon === "string" && favicon
      ? { icons: { icon: `/api/tema-favicon?v=${createHash("sha1").update(favicon).digest("hex").slice(0, 12)}` } }
      : {}),
  }
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" suppressHydrationWarning>
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body suppressHydrationWarning>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
