import { ShieldCheck } from "@medusajs/icons"
import { Container, Heading, clx } from "@medusajs/ui"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import type { AppearanceSettings } from "../../lib/checkout-2/appearance"
import { safeColor } from "../../lib/checkout-2/colors"
import type { FooterSettings, LegalInfo } from "../../lib/checkout-2/footer"
import {
  htmlToText,
  sanitizeAnnouncement,
  type HeaderSettings,
} from "../../lib/checkout-2/header"
import { buildCheckoutHtml } from "../../lib/checkout-2/preview-html"
import type { SummarySettings } from "../../lib/checkout-2/summary"

const mmss = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`

export const PreviewCard = ({
  title = "Prévia ao vivo",
  action,
  children,
}: {
  title?: string
  action?: ReactNode
  children: ReactNode
}) => (
  <Container className="divide-y p-0">
    <div className="flex items-center justify-between gap-x-4 px-6 py-4">
      <Heading level="h2">{title}</Heading>
      {action}
    </div>
    <div className="p-4">{children}</div>
  </Container>
)

/** Mostra o topo do checkout com a configuração dada. O cronômetro reinicia a cada carregamento. */
export const HeaderPreview = ({
  s,
  storeName = "Sua loja",
}: {
  s: HeaderSettings
  storeName?: string
}) => {
  const total =
    Math.max(0, Number.isFinite(s.timerMinutes) ? s.timerMinutes : 0) * 60
  const [left, setLeft] = useState(total)

  useEffect(() => {
    setLeft(total)
    if (!total) {
      return
    }
    const timer = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(timer)
  }, [total])

  const hasText = htmlToText(s.announcementHtml).length > 0
  const justify = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  }[s.logoPosition]

  return (
    <div className="border-ui-border-base overflow-hidden rounded-md border">
      <div
        className={clx("flex items-center px-6 py-4", justify)}
        style={{
          background: safeColor(s.headerColor, "#FFFFFF"),
          color: safeColor(s.elementsColor, "#666666"),
        }}
      >
        {s.logoDataUrl ? (
          <img
            src={s.logoDataUrl}
            alt={storeName}
            className="h-10 max-w-[300px] object-contain"
          />
        ) : (
          <span className="text-lg font-medium">{storeName}</span>
        )}
      </div>
      {(hasText || total > 0) && (
        <div
          className="flex flex-wrap items-center justify-center gap-3 px-4 py-2 text-center text-sm"
          style={{
            background: safeColor(s.barColor, "#000000"),
            color: safeColor(s.barTextColor, "#FFFFFF"),
          }}
        >
          {hasText && (
            <span
              dangerouslySetInnerHTML={{
                __html: sanitizeAnnouncement(s.announcementHtml),
              }}
            />
          )}
          {total > 0 && (
            <span className="flex items-center gap-2">
              {s.timerText && <span>{s.timerText}</span>}
              <strong
                className="font-mono"
                style={{ color: safeColor(s.timerColor, "#FFC926") }}
              >
                {mmss(left)}
              </strong>
            </span>
          )}
        </div>
      )}
    </div>
  )
}

/** Rodapé do checkout com a configuração dada. */
export const FooterPreview = ({
  s,
  legal,
}: {
  s: FooterSettings
  legal: LegalInfo
}) => {
  const lines = [
    s.showStoreName && legal.storeName,
    s.showSiteUrl && legal.siteUrl,
    s.showStoreAddress && legal.address,
    s.showLegalInfo &&
      [legal.legalName, legal.taxId].filter(Boolean).join(" · "),
  ].filter(Boolean) as string[]
  const support = s.showSupport
    ? [s.supportPhone, s.supportEmail].filter(Boolean)
    : []
  const empty =
    !s.showPaymentIcons &&
    !s.showSecuritySeal &&
    !lines.length &&
    !support.length

  return (
    <footer
      className={clx(
        "border-ui-border-base flex flex-col gap-3 rounded-md border px-6 py-5 text-sm",
        s.mobileAlignment === "center"
          ? "items-center text-center"
          : "items-start text-left"
      )}
      style={{
        background: safeColor(s.footerColor, "#F5F5F5"),
        color: safeColor(s.textColor, "#666666"),
      }}
    >
      {empty && <span className="opacity-70">Rodapé sem itens.</span>}
      {s.showPaymentIcons && (
        <div
          className="flex items-center gap-2 text-xs"
          aria-label="Formas de pagamento: cartão, Pix e boleto"
        >
          {["Cartão", "Pix", "Boleto"].map((method) => (
            <span
              key={method}
              className="rounded border border-current px-2 py-0.5"
            >
              {method}
            </span>
          ))}
        </div>
      )}
      {s.showSecuritySeal && (
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden />
          Compra protegida
        </div>
      )}
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {support.length > 0 && <p>Atendimento: {support.join(" · ")}</p>}
    </footer>
  )
}

/** Prévia isolada: iframe sandbox sem scripts, para o CSS do lojista não vazar para o painel. */
export const CheckoutFrame = ({
  appearance,
  summary,
}: {
  appearance: AppearanceSettings
  summary: SummarySettings
}) => {
  const [mobile, setMobile] = useState(false)
  const html = useMemo(
    () => buildCheckoutHtml(appearance, summary, mobile),
    [appearance, summary, mobile]
  )
  const sizeButton = (active: boolean) =>
    clx(
      "txt-compact-small-plus rounded-md px-2.5 py-1 outline-none focus-visible:shadow-borders-focus",
      active
        ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest"
        : "text-ui-fg-subtle hover:text-ui-fg-base"
    )

  return (
    <PreviewCard
      action={
        <div
          role="group"
          aria-label="Tamanho da prévia"
          className="bg-ui-bg-component flex gap-x-1 rounded-lg p-0.5"
        >
          <button
            type="button"
            aria-pressed={!mobile}
            onClick={() => setMobile(false)}
            className={sizeButton(!mobile)}
          >
            Computador
          </button>
          <button
            type="button"
            aria-pressed={mobile}
            onClick={() => setMobile(true)}
            className={sizeButton(mobile)}
          >
            Celular
          </button>
        </div>
      }
    >
      <div className="border-ui-border-base bg-ui-bg-component flex justify-center overflow-hidden rounded-md border">
        <iframe
          title="Prévia do checkout"
          sandbox=""
          srcDoc={html}
          className={clx(
            "h-[560px] border-0 bg-white",
            mobile ? "w-[375px] max-w-full" : "w-full"
          )}
        />
      </div>
    </PreviewCard>
  )
}
