import { ArrowUpRightOnBox, ComputerDesktop, Phone } from "@medusajs/icons"
import { Button, Container, Heading, Text, clx } from "@medusajs/ui"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import type { RulesSettings } from "../../lib/shared/rules"
import { STOREFRONT_URL } from "../../lib/thema/api"
import { CartPreview } from "./cart-preview"

type Device = "mobile" | "desktop"

const DESKTOP_WIDTH = 1280
const DESKTOP_HEIGHT = 860
const MOBILE_WIDTH = 390
const MOBILE_HEIGHT = 760
const FULLSCREEN_BAR = 52

export const cartPreviewUrl = () => `${STOREFRONT_URL}/cart-preview?origin=${encodeURIComponent(window.location.origin)}`

const storefrontOrigin = (() => {
  try {
    return STOREFRONT_URL ? new URL(STOREFRONT_URL).origin : null
  } catch {
    return null
  }
})()

/**
 * O carrinho da vitrine dentro do painel. O rascunho vai por mensagem, sem recarregar
 * o quadro: a visualização (celular ou computador) continua como está enquanto você edita.
 */
export const CartLivePreview = ({ settings }: { settings: RulesSettings }) => {
  const [device, setDevice] = useState<Device>("mobile")
  const [fullscreen, setFullscreen] = useState(false)
  const [loading, setLoading] = useState(true)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const readyRef = useRef(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  const [windowSize, setWindowSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [src] = useState(() => cartPreviewUrl())

  const sendDraft = useCallback((draft: RulesSettings) => {
    if (!readyRef.current || !storefrontOrigin || !frameRef.current?.contentWindow) return
    const { cartMode, freeShippingFrom, cartButtonText, drawerButtonBg, drawerButtonText, showShippingCalcInCart, maxItemsPerOrder } = draft
    frameRef.current.contentWindow.postMessage(
      {
        type: "cart1-draft",
        settings: {
          cartMode,
          freeShippingFrom,
          buttonText: cartButtonText,
          drawerColors: { buttonBg: drawerButtonBg, buttonText: drawerButtonText },
          showShippingCalcInCart,
          maxItemsPerOrder,
        },
      },
      storefrontOrigin
    )
  }, [])

  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // A vitrine avisa quando está pronta; a partir daí cada mudança é enviada com um pequeno atraso.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!storefrontOrigin || event.origin !== storefrontOrigin) return
      if (event.data?.type === "cart1-ready") {
        readyRef.current = true
        setLoading(false)
        sendDraft(settingsRef.current)
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [sendDraft])

  useEffect(() => {
    const timer = setTimeout(() => sendDraft(settings), 150)
    return () => clearTimeout(timer)
  }, [settings, sendDraft])

  // Ao trocar de tamanho ou entrar na tela cheia o quadro recarrega; o aviso de pronto manda o rascunho de novo.
  useEffect(() => {
    readyRef.current = false
    setLoading(true)
  }, [device, fullscreen])

  // O computador cabe na largura da coluna. Mede só ao redimensionar a janela, sem observar o próprio quadro,
  // para não haver ciclo de medir-e-redesenhar.
  useLayoutEffect(() => {
    const update = () => {
      const el = stageRef.current
      if (!el) return
      // Desconta o espaçamento interno da área, senão o quadro fica mais largo que o espaço e corta a direita.
      const style = getComputedStyle(el)
      const inner = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      setScale(Math.min(1, inner / DESKTOP_WIDTH))
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [device])

  // Na tela cheia o quadro acompanha a janela inteira.
  useEffect(() => {
    if (!fullscreen) return
    const onResize = () => setWindowSize({ w: window.innerWidth, h: window.innerHeight })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false)
    }
    window.addEventListener("resize", onResize)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("keydown", onKey)
    }
  }, [fullscreen])

  if (!STOREFRONT_URL) {
    return <CartPreview settings={settings} />
  }

  const openFullscreen = () => {
    setWindowSize({ w: window.innerWidth, h: window.innerHeight })
    setDevice("desktop")
    setFullscreen(true)
  }

  const frame = (
    <iframe
      key={device}
      title="Prévia do carrinho"
      ref={frameRef}
      src={src}
      className="block border-0 bg-white"
      style={
        device === "mobile"
          ? { width: MOBILE_WIDTH, height: MOBILE_HEIGHT }
          : { width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }
      }
    />
  )

  if (fullscreen) {
    const fullScale = windowSize.w / DESKTOP_WIDTH
    const areaHeight = windowSize.h - FULLSCREEN_BAR
    return (
      <div className="bg-ui-bg-base fixed inset-0 z-[1000] flex flex-col">
        <div className="flex h-[52px] items-center justify-between border-b px-4">
          <Text size="small" weight="plus">Prévia do carrinho · Computador</Text>
          <div className="flex items-center gap-x-2">
            {loading && <Text size="xsmall" className="text-ui-fg-subtle">Atualizando…</Text>}
            <Button size="small" variant="secondary" onClick={() => setFullscreen(false)}>
              Fechar
            </Button>
          </div>
        </div>
        <div style={{ width: windowSize.w, height: areaHeight, overflow: "hidden" }}>
          <iframe
            key="fullscreen"
            title="Prévia do carrinho"
            ref={frameRef}
            src={src}
            className="block border-0 bg-white"
            style={{ width: DESKTOP_WIDTH, height: areaHeight / fullScale, transform: `scale(${fullScale})`, transformOrigin: "top left" }}
          />
        </div>
      </div>
    )
  }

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
          <Button size="small" variant="secondary" onClick={openFullscreen}>
            Tela cheia
          </Button>
          <Button size="small" variant="secondary" asChild>
            <a href={cartPreviewUrl()} target="_blank" rel="noopener noreferrer">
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
            style={{ maxWidth: DESKTOP_WIDTH * scale, height: DESKTOP_HEIGHT * scale }}
          >
            <div style={{ height: DESKTOP_HEIGHT * scale, overflow: "hidden" }}>{frame}</div>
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
