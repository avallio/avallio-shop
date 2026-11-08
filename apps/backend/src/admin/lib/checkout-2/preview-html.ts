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
 * Os valores vêm das configurações; o CSS do lojista entra por último.
 */
export function buildCheckoutHtml(
  a: AppearanceSettings,
  s: SummarySettings,
  mobile: boolean
): string {
  // "<" vira escape de CSS (\3c): nada do CSS do lojista volta a ser HTML dentro da prévia.
  const custom = a.customCss.replace(/</g, "\\3c ")
  const summaryOpen = !mobile || s.mobileSummary === "open"
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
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
*{box-sizing:border-box} body{margin:0;font:14px/20px var(--texts-font-family);color:#333;background:#fafafa}
.top{background:#fff;padding:14px 20px;border-bottom:1px solid #e5e5e5;font-weight:600}
.steps{display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px;font-size:12px}
.steps span{padding:4px 10px;border-radius:999px;background:#eee;color:#777}
.steps span.on{background:var(--active-step);color:#fff}
main{display:grid;gap:16px;padding:0 20px 24px;${mobile ? "" : "grid-template-columns:1fr 1fr;"}}
section,details{background:#fff;border:1px solid #e5e5e5;border-radius:8px;padding:14px}
h2{margin:0 0 10px;font:600 15px var(--titles-font-family);color:var(--title-color);text-transform:var(--titles-uppercase)}
summary{cursor:default;font:600 15px var(--titles-font-family);color:var(--title-color);text-transform:var(--titles-uppercase)}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}
.old{text-decoration:line-through;color:#999;margin-right:6px}.now{color:var(--discount);font-weight:600}
.tag{background:var(--tag-bg);color:var(--tag-text);border-radius:4px;padding:1px 6px;font-size:12px}
input,textarea{width:100%;padding:8px;border:1px solid #bbb;border-radius:var(--default-radius);font:inherit}
button{font:600 14px var(--texts-font-family);border:0;padding:9px 16px;border-radius:var(--default-radius);text-transform:var(--btn-uppercase)}
.b1{background:var(--btn1-bg);color:var(--btn1-text)} .b2{background:var(--btn2-bg);color:var(--btn2-text)}
.b3{background:none;color:var(--btn3-text);padding:4px 0;text-decoration:underline}
.qty{display:inline-flex;gap:6px;align-items:center}.qty b{padding:0 8px;border:1px solid #ccc;border-radius:4px}
.hl{background:#eef7f0;border:1px solid #cfe6d4;border-radius:6px;padding:8px;margin-bottom:10px;font-size:13px}
.pop{border:1px dashed #bbb;border-radius:6px;padding:8px;font-size:13px}
</style>
<style>${custom}</style></head><body>
<div class="top">Sua loja</div>
<div class="steps"><span class="on">1 Identificação</span><span>2 Entrega</span><span>3 Pagamento</span></div>
<main>
<section>
  <h2>Seus dados</h2>
  <label>E-mail<input placeholder="voce@email.com" aria-label="E-mail"></label>
  <div class="row"><button class="b2">Calcular frete</button><button class="b1">Continuar</button></div>
  ${a.firstPurchasePopupIcon ? `<p class="pop">★ Exemplo de aviso: você ganhou um cupom para a 1ª compra.</p>` : `<p class="pop">Exemplo de aviso: você ganhou um cupom para a 1ª compra.</p>`}
</section>
<details ${summaryOpen ? "open" : ""}>
  <summary>Resumo da compra</summary>
  ${a.highlightBestDiscount ? `<div class="hl">Pague no Pix e ganhe 10% de desconto.</div>` : ""}
  <div class="row"><span>Produto de exemplo ${s.allowQtyChange ? `<span class="qty"><b>−</b>1<b>+</b></span>` : "× 1"}</span>
    <span><span class="old">R$ 100,00</span><span class="now">R$ 90,00</span> <span class="tag">-10%</span></span></div>
  ${s.showCoupon ? `<div class="row"><input placeholder="Cupom de desconto" aria-label="Cupom"><button class="b2">Aplicar</button></div><div class="row"><span></span><button class="b3">Remover cupom</button></div>` : ""}
  ${s.showOrderNote ? `<div class="row"><textarea rows="2" placeholder="Observação da compra" aria-label="Observação"></textarea></div>` : ""}
</details>
</main></body></html>`
}
