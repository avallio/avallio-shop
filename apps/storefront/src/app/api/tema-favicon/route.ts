import { getActiveTheme } from "@lib/data/thema"
import { NextResponse } from "next/server"

const DATA_URL = /^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/

/**
 * Serve o favicon do tema publicado como arquivo de imagem, em uma URL própria.
 * Navegadores guardam favicon em cache por URL; o ?v= do metadata muda quando o favicon muda.
 */
export async function GET() {
  const theme = await getActiveTheme().catch(() => null)
  const favicon = theme?.settings.favicon
  const match = typeof favicon === "string" ? DATA_URL.exec(favicon) : null
  if (!match) {
    return new NextResponse(null, { status: 404 })
  }

  return new NextResponse(new Uint8Array(Buffer.from(match[2], "base64")), {
    headers: {
      "Content-Type": match[1],
      "Cache-Control": "no-cache",
    },
  })
}
