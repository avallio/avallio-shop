import { Photo } from "@medusajs/icons"
import { Skeleton } from "@medusajs/ui"
import { useEffect, useRef, useState } from "react"
import { STOREFRONT_URL, newPreviewToken, themaApi } from "../../lib/thema/api"
import { LivePreviewFrame } from "./editor/preview/live-preview-frame"

/** Largura de um computador: a vitrine é desenhada nessa largura e depois reduzida para caber no cartão. */
const DESKTOP_WIDTH = 1280

/**
 * Prévia de um tema: a vitrine desenhando o conteúdo gravado (themeId) ou o do catálogo (catalogId),
 * reduzida para caber no cartão. Mesma prévia de "Ver prévia".
 */
export const ThemeThumbnail = ({
  themeId,
  catalogId,
  name,
  height = 220,
}: {
  themeId?: string
  catalogId?: string
  name: string
  height?: number
}) => {
  const token = useRef(newPreviewToken())
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) {
      return
    }
    const update = () => setScale(el.clientWidth / DESKTOP_WIDTH)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!STOREFRONT_URL) {
      return
    }
    let cancelled = false
    const content = themeId
      ? themaApi.getContent(themeId).then((res) => res.content)
      : themaApi.getCatalogContent(catalogId ?? "").then((res) => res.content)
    content
      .then((c) => themaApi.savePreview(token.current, c))
      .then(() => !cancelled && setReady(true))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [themeId, catalogId])

  return (
    <div ref={box} className="w-full overflow-hidden rounded-lg" style={{ height }}>
      {!STOREFRONT_URL || failed ? (
        <div
          role="img"
          aria-label={`Prévia do tema ${name} indisponível`}
          className="bg-ui-bg-component text-ui-fg-muted flex h-full items-center justify-center"
        >
          <Photo />
        </div>
      ) : !ready ? (
        <Skeleton className="h-full w-full" />
      ) : (
        <div
          aria-label={`Prévia do tema ${name}`}
          className="pointer-events-none origin-top-left"
          style={{ width: DESKTOP_WIDTH, height: height / scale, transform: `scale(${scale})` }}
        >
          <LivePreviewFrame
            token={token.current}
            templateKey="index"
            mobile={false}
            version={1}
            inspector={false}
            selection={null}
          />
        </div>
      )}
    </div>
  )
}
