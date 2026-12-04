import type { CheckoutSettings, CheckoutExtras } from "@lib/data/checkout-settings"
import { ShoppingBag } from "@medusajs/icons"
import CountdownBar from "@modules/checkout/components/escassez"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Arredondamento de campos e botões: quadrado, arredondado, redondo ou o valor personalizado em px. */
const radiusOf = (shape: string, px: number) =>
  shape === "rect" ? "0px" : shape === "pill" ? "999px" : shape === "custom" ? `${Math.min(40, Math.max(0, px))}px` : "8px"

/** Moldura do checkout: cores do painel "Checkout", CSS extra e cabeçalho. Usada pela página real e pela prévia. */
const CheckoutShell = ({
  settings: s,
  children,
  chromeless = false,
}: {
  settings: CheckoutSettings
  children: React.ReactNode
  /** Prévia do Order bump: sem cabeçalho, banner e cronômetro. */
  chromeless?: boolean
}) => {
  const customCss = s.customCss.trim()

  // Fontes abertas do Google: carregadas só quando escolhidas; Inter já vem do site.
  const fontUrl = [s.titleFont, s.textFont]
    .filter((f, i, all) => f !== "Inter" && all.indexOf(f) === i)
    .map((f) => `family=${f.replace(/ /g, "+")}:wght@400;600;700`)
    .join("&")
  const typography = `${fontUrl ? `@import url("https://fonts.googleapis.com/css2?${fontUrl}&display=swap");` : ""}
.checkout-page { font-family: var(--text-font), sans-serif; }
.checkout-page h1, .checkout-page h2, .checkout-page h3 { font-family: var(--title-font), sans-serif; text-transform: ${s.titleUppercase ? "uppercase" : "none"}; }
.checkout-page input, .checkout-page select { background-color: var(--field-bg) !important; }
.checkout-page input, .checkout-page select, .checkout-page [role="radio"], .checkout-page .checkout-field { border-radius: var(--field-radius); }
.checkout-page .checkout-btn { text-transform: ${s.buttonUppercase ? "uppercase" : "none"}; }`

  const cssVariables = {
    "--title-font": `"${s.titleFont}"`,
    "--text-font": `"${s.textFont}"`,
    "--btn1-bg": s.buttonBg,
    "--btn1-text": s.buttonText,
    "--title-color": s.titleColor,
    "--checkout-accent": s.accentColor,
    "--checkout-accent-soft": s.accentSoftColor,
    "--checkout-summary-bg": s.summaryBg,
    "--coupon-bg": s.couponBg,
    "--coupon-text": s.couponText,
    "--total-color": s.totalColor,
    "--discount-color": s.discountColor,
    "--summary-text": s.summaryText,
    "--field-bg": s.fieldBg,
    "--default-radius": radiusOf(s.buttonShape, s.buttonRadius),
    "--field-radius": radiusOf(s.fieldShape, s.fieldRadius),
  } as React.CSSProperties

  return (
    <div
      id="checkout-page"
      className="checkout-page relative min-h-screen w-full bg-white text-[#111111] small:bg-[linear-gradient(90deg,#ffffff_50%,var(--checkout-summary-bg)_50%)]"
      style={cssVariables}
    >
      {!chromeless && (
<>
      {s.bannerEnabled && s.bannerText.trim() && (
        <div
          className="px-4 py-2 text-center text-[13px] font-medium"
          style={{ background: s.bannerBg, color: s.bannerTextColor }}
          data-testid="checkout-banner"
        >
          {s.bannerText}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: typography }} />
      {customCss && (
        <style
          id="checkout-custom-css"
          dangerouslySetInnerHTML={{ __html: customCss }}
        />
      )}

      {!s.hideHeader && (
      <header className="checkout-header border-b border-[#e6e6e6] bg-white">
        <nav className="relative mx-auto flex h-16 w-full max-w-[1100px] items-center justify-between px-4 small:px-6">
          <LocalizedClientLink
            href="/"
            className={
              s.logoPosition === "center"
                ? "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                : s.logoPosition === "right"
                  ? "ml-auto"
                  : undefined
            }
            data-testid="store-link"
          >
            {s.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.logoDataUrl}
                alt={s.storeName}
                className="h-10 w-auto max-w-[180px] object-contain"
              />
            ) : (
              <span className="text-[18px] font-medium uppercase text-[#111111]">
                {s.storeName}
              </span>
            )}
          </LocalizedClientLink>
          {s.showCartIcon && (
            <LocalizedClientLink
              href="/cart"
              aria-label="Voltar ao carrinho"
              className={`flex h-10 w-10 items-center justify-center rounded-full text-[var(--checkout-accent)] transition-colors hover:bg-[#f5f5f5]${s.logoPosition === "right" ? " order-first" : ""}`}
              data-testid="back-to-cart-link"
            >
              <ShoppingBag />
            </LocalizedClientLink>
          )}
        </nav>
        {s.headerBannerDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.headerBannerDataUrl} alt="" className="block h-auto w-full" data-testid="checkout-header-banner" />
        )}
      </header>
      )}
</>
      )}

      {s.timerEnabled && (
        <CountdownBar
          minutes={s.timerMinutes}
          text={s.timerText}
          bg={s.timerBg}
          color={s.timerTextColor}
        />
      )}

      <div
        id="checkout-container"
        className="checkout-container relative"
        data-testid="checkout-container"
      >
        {children}
      </div>
    </div>
  )
}

/** Rodapé do checkout (Rodapé e Dados da loja do Checkout 2.0): cores, pagamento, selo, contato e dados legais. */
export const LegalFooter = ({ legal, settings: s }: { legal: CheckoutExtras["legal"]; settings: CheckoutSettings }) => {
  const legalLines = [legal.storeName, legal.legalName, legal.siteUrl].filter(Boolean)
  const contacts = [s.supportPhone && `Atendimento: ${s.supportPhone}`, s.supportEmail].filter(Boolean)
  // CNPJ e endereço ficam lado a lado, em uma linha, quando ativados no painel.
  const inline = [s.showTaxId && legal.taxId && `CNPJ ${legal.taxId}`, s.showAddress && legal.address].filter(Boolean) as string[]
  const hasAny = legalLines.length || contacts.length || inline.length || s.showPaymentIcons || s.showSecuritySeal
  if (!hasAny) return null
  return (
    <footer
      className="w-full px-4 py-8 text-center text-[12px] leading-relaxed"
      style={{ background: s.footerBg, color: s.footerText }}
      data-testid="checkout-legal"
    >
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-2">
        {s.showSecuritySeal && <p className="font-semibold">{s.securityText}</p>}
        {s.showPaymentIcons && <p>{s.paymentsText}</p>}
        {contacts.map((c) => (
          <p key={c}>{c}</p>
        ))}
        {inline.length > 0 && (
          <div className="flex flex-nowrap items-center justify-center gap-6 whitespace-nowrap" data-testid="footer-inline">
            {inline.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}
        {legalLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </footer>
  )
}

export default CheckoutShell
