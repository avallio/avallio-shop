import { sanitizeAndFixCss } from "./css-fixer"
import type { AppearanceSettings, ButtonShape } from "./appearance"
import type { SummarySettings } from "./summary"

const RADIUS: Record<ButtonShape, string> = {
  rect: "0px",
  rounded: "8px",
  pill: "999px",
}

export const buttonRadius = (shape: ButtonShape) => RADIUS[shape]

/**
 * Monta um checkout de exemplo como documento isolado (para iframe sandbox sem scripts).
 * Os valores vêm das configurações; o CSS do lojista entra por último e é autocorrigido.
 */
export function buildCheckoutHtml(
  a: AppearanceSettings,
  s: SummarySettings,
  mobile: boolean
): string {
  // Autocorrige tags <style>, comentários de barra única e caracteres perigosos
  const custom = sanitizeAndFixCss(a.customCss)
  const summaryOpen = !mobile || s.mobileSummary === "open"

  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src * data:">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{
  --default-radius:${RADIUS[a.buttonShape]};
  --titles-font-family:"${a.titleFont}",system-ui,sans-serif;
  --texts-font-family:"${a.textFont}",system-ui,sans-serif;
  --titles-uppercase:${a.titleUppercase ? "uppercase" : "none"};
  --btn-uppercase:${a.buttonUppercase ? "uppercase" : "none"};
  --title-color:${a.titleColor}; --active-step:${a.activeStepColor}; --discount:${a.discountValueColor};
  --tag-bg:${a.tagColor}; --tag-text:${a.tagTextColor};
  --btn1-bg:${a.primaryBg}; --btn1-text:${a.primaryText};
  --btn2-bg:${a.secondaryBg}; --btn2-text:${a.secondaryText}; --btn3-text:${a.tertiaryText};
}
*{box-sizing:border-box}
body{margin:0;font:14px/20px var(--texts-font-family);color:#333;background:#fafafa}
.top, .checkout-header, .header-checkout{background:#fff;padding:14px 20px;border-bottom:1px solid #e5e5e5;font-weight:600}
.steps, .checkout-steps{display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px;font-size:12px}
.steps span, .checkout-step{padding:4px 10px;border-radius:999px;background:#eee;color:#777}
.steps span.on, .checkout-step.on, .checkout-step.enabled .holder-icon{background:var(--active-step);color:#fff}
main, .holder-cols-checkout{display:grid;gap:16px;padding:0 20px 24px;${mobile ? "" : "grid-template-columns:1fr 1fr;"}}
section, details, .box-checkout, .cart-resume{background:#fff;border:1px solid #e5e5e5;border-radius:8px;padding:14px}
h2, .box-title h2{margin:0 0 10px;font:600 15px var(--titles-font-family);color:var(--title-color);text-transform:var(--titles-uppercase)}
summary{cursor:default;font:600 15px var(--titles-font-family);color:var(--title-color);text-transform:var(--titles-uppercase)}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}
.old{text-decoration:line-through;color:#999;margin-right:6px}.now{color:var(--discount);font-weight:600}
.tag, .discount-flag{background:var(--tag-bg);color:var(--tag-text);border-radius:4px;padding:1px 6px;font-size:12px}
input, textarea{width:100%;padding:8px;border:1px solid #bbb;border-radius:var(--default-radius);font:inherit}
button, .btn{font:600 14px var(--texts-font-family);border:0;padding:9px 16px;border-radius:var(--default-radius);text-transform:var(--btn-uppercase);cursor:pointer}
.b1, .btn-primary{background:var(--btn1-bg);color:var(--btn1-text)}
.b2, .btn-secondary{background:var(--btn2-bg);color:var(--btn2-text)}
.b3{background:none;color:var(--btn3-text);padding:4px 0;text-decoration:underline}
.qty, .item-quantity-selector-holder{display:inline-flex;gap:6px;align-items:center}
.qty b, .input-quantity{padding:0 8px;border:1px solid #ccc;border-radius:4px}
.switch-control{border:1px solid #ccc;background:#f5f5f5;padding:2px 8px;border-radius:4px;cursor:pointer}
.hl{background:#eef7f0;border:1px solid #cfe6d4;border-radius:6px;padding:8px;margin-bottom:10px;font-size:13px}
.pop{border:1px dashed #bbb;border-radius:6px;padding:8px;font-size:13px}
footer{margin-top:20px;padding:16px 20px;border-top:1px solid #eee;font-size:12px;color:#777}
</style>
<style id="custom-checkout-css">
${custom}
</style>
</head>
<body class="checkout-page checkout-body">
<div class="top checkout-header header-checkout holder-countdown">
  <div class="store-name">Sua loja</div>
</div>
<div class="steps checkout-steps">
  <span class="on checkout-step enabled"><span class="holder-icon connect">1</span> Identificação</span>
  <span class="checkout-step">2 Entrega</span>
  <span class="checkout-step">3 Pagamento</span>
</div>
<main class="holder-cols-checkout checkout-main checkout-container" id="checkout-container">
<section class="box-checkout active section-ident step-1">
  <div class="box-title">
    <h2>Seus dados</h2>
  </div>
  <div class="clearfix form-group">
    <label>E-mail<input class="form-control" placeholder="voce@email.com" aria-label="E-mail"></label>
  </div>
  <div class="row">
    <button class="b2 btn btn-secondary">Calcular frete</button>
    <button class="b1 btn btn-primary btn-continue">Continuar</button>
  </div>
  ${a.firstPurchasePopupIcon ? `<p class="pop">★ Exemplo de aviso: você ganhou um cupom para a 1ª compra.</p>` : `<p class="pop">Exemplo de aviso: você ganhou um cupom para a 1ª compra.</p>`}
</section>
<details ${summaryOpen ? "open" : ""} class="cart-resume box-checkout box-resume box-top-resume opened">
  <summary class="box-title">Resumo da compra</summary>
  <div class="box-content">
    ${a.highlightBestDiscount ? `<div class="hl">Pague no Pix e ganhe 10% de desconto.</div>` : ""}
    <div class="row holder-container-resume">
      <span>Produto de exemplo 
        ${s.allowQtyChange ? `<span class="qty item-quantity-selector-holder"><button type="button" class="switch-control less">−</button><b class="input-quantity">1</b><button type="button" class="switch-control more">+</button></span>` : "× 1"}
      </span>
      <span>
        <span class="old">R$ 100,00</span>
        <span class="now">R$ 90,00</span> 
        <span class="tag c-green-2 discount-flag">-10%</span>
      </span>
    </div>
    ${s.showCoupon ? `<div class="row holder-promocode"><input class="form-control" placeholder="Cupom de desconto" aria-label="Cupom"><button class="b2 btn btn-secondary">Aplicar</button></div><div class="row"><span></span><button class="b3">Remover cupom</button></div>` : ""}
    ${s.showOrderNote ? `<div class="row"><textarea rows="2" placeholder="Observação da compra" aria-label="Observação"></textarea></div>` : ""}
  </div>
</details>
</main>
<footer class="footer-checkout">
  <div class="container">
    <span class="f14">Pagamento 100% seguro</span>
  </div>
</footer>
</body></html>`
}
