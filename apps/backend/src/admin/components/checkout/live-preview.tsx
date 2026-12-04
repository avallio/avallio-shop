import { ArrowUpRightOnBox, ComputerDesktop, Phone } from "@medusajs/icons"
import { Button, Container, Heading, Text, clx } from "@medusajs/ui"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import type { CheckoutSettings } from "../../lib/checkout/settings"
import { STOREFRONT_URL } from "../../lib/thema/api"
import { CheckoutPreview } from "./preview"

type Device = "mobile" | "desktop"

const DESKTOP_WIDTH = 1280
const DESKTOP_HEIGHT = 860
const MOBILE_WIDTH = 390
const MOBILE_HEIGHT = 760

export const previewUrl = () => `${STOREFRONT_URL}/checkout-preview?origin=${encodeURIComponent(window.location.origin)}`

const storefrontOrigin = (() => {
  try {
    return STOREFRONT_URL ? new URL(STOREFRONT_URL).origin : null
  } catch {
    return null
  }
})()

/**
 * A página de checkout da vitrine dentro do painel. O rascunho vai por mensagem, sem recarregar
 * o quadro: a visualização (celular ou computador) continua como está enquanto você edita.
 */
export const CheckoutLivePreview = ({ settings, focus }: { settings: CheckoutSettings; focus?: "payment" | "footer" }) => {
  const [device, setDevice] = useState<Device>("mobile")
  const [loading, setLoading] = useState(true)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const readyRef = useRef(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  // Altura do conteúdo informada pela vitrine: o quadro encolhe e cresce junto com a página.
  const [contentHeight, setContentHeight] = useState<number | null>(null)
  const [src] = useState(() => previewUrl())

  const sendDraft = useCallback(
    (draft: CheckoutSettings) => {
      if (!readyRef.current || !storefrontOrigin || !frameRef.current?.contentWindow) return
      const { customCss: _css, ...rest } = draft
      frameRef.current.contentWindow.postMessage({ type: "checkout1-draft", settings: rest, focus: focus ?? null }, storefrontOrigin)
    },
    [focus]
  )

  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // A vitrine avisa quando está pronta; a partir daí cada mudança é enviada com um pequeno atraso.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!storefrontOrigin || event.origin !== storefrontOrigin) return
      if (event.data?.type === "checkout1-ready") {
        readyRef.current = true
        setLoading(false)
        sendDraft(settingsRef.current)
      }
      if (event.data?.type === "checkout1-height" && typeof event.data.height === "number") {
        setContentHeight(Math.max(240, event.data.height))
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [sendDraft])

  useEffect(() => {
    const timer = setTimeout(() => sendDraft(settings), 150)
    return () => clearTimeout(timer)
  }, [settings, sendDraft])

  // Ao trocar entre celular e computador o quadro recarrega; o aviso de pronto manda o rascunho de novo.
  useEffect(() => {
    readyRef.current = false
    setLoading(true)
    setContentHeight(null)
  }, [device])

  // O computador é desenhado em 1280 px e reduzido para caber na coluna.
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => setScale(Math.min(1, (el.clientWidth - 2) / DESKTOP_WIDTH))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [device])

  if (!STOREFRONT_URL) {
    return <CheckoutPreview settings={settings} />
  }

  const frameHeight = contentHeight ?? (device === "mobile" ? MOBILE_HEIGHT : DESKTOP_HEIGHT)

  const frame = (
    <iframe
      key={device}
      title="Prévia do checkout"
      ref={frameRef}
      src={src}
      className="block border-0 bg-white"
      style={
        device === "mobile"
          ? { width: MOBILE_WIDTH, height: frameHeight }
          : { width: DESKTOP_WIDTH, height: frameHeight, transform: `scale(${scale})`, transformOrigin: "top left" }
      }
    />
  )

  return (
    <Container className="divide-y p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div>
          <Heading level="h2">Prévia</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            A página real da loja com dados de exemplo.
          </Text>
        </div>
        <div className="flex items-center gap-x-2">
          <div role="tablist" aria-label="Tamanho da prévia" className="bg-ui-bg-subtle flex rounded-lg p-0.5">
            {(
              [
                ["mobile", "Celular", Phone],
                ["desktop", "Computador", ComputerDesktop],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={device === value}
                onClick={() => setDevice(value)}
                className={clx(
                  "txt-compact-small-plus flex items-center gap-x-1.5 rounded-md px-2.5 py-1 transition-colors",
                  device === value
                    ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest"
                    : "text-ui-fg-subtle hover:text-ui-fg-base"
                )}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
          <Button size="small" variant="secondary" asChild>
            <a href={previewUrl()} target="_blank" rel="noopener noreferrer">
              Abrir prévia
              <ArrowUpRightOnBox />
            </a>
          </Button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative flex justify-center overflow-hidden rounded-b-lg px-4 py-8"
        style={{
          background:
            "radial-gradient(circle at 1px 1px, rgba(120,120,130,0.22) 1px, transparent 0) 0 0 / 18px 18px, linear-gradient(180deg, #f4f4f5, #e9e9ec)",
        }}
      >
        {device === "mobile" ? (
          <div className="overflow-hidden rounded-xl bg-white shadow-[0_20px_40px_-25px_rgba(0,0,0,0.4)]" style={{ width: MOBILE_WIDTH }}>
            {frame}
          </div>
        ) : (
          <div
            className="w-full overflow-hidden rounded-xl bg-white shadow-[0_20px_40px_-25px_rgba(0,0,0,0.4)]"
            style={{ maxWidth: DESKTOP_WIDTH * scale, height: frameHeight * scale }}
          >
            <div style={{ height: frameHeight * scale, overflow: "hidden" }}>{frame}</div>
          </div>
        )}
        {loading && (
          <span className="bg-ui-bg-base text-ui-fg-subtle shadow-elevation-card-rest absolute right-4 top-3 rounded-full px-2.5 py-0.5 text-[11px]">
            Atualizando…
          </span>
        )}
      </div>
    </Container>
  )
}
