// Estilo da vitrine de exemplo. Tudo que depende do tema vem de variáveis CSS (--tp-*, --s-*) definidas a partir do conteúdo.
// As variáveis --color-* e --shadow-* vêm da interface (copiadas para dentro do quadro) e só servem aos realces do editor.
export const PREVIEW_CSS = `
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{background:var(--s-bg)}
.tp-root{font-family:var(--tp-font-body);font-size:var(--tp-base);line-height:1.5;color:var(--s-text);background:var(--s-bg);min-height:100vh}
.tp-root h1,.tp-root h2,.tp-root h3{font-family:var(--tp-font-heading);font-weight:var(--tp-heading-weight);line-height:1.15;margin:0}
.tp-root a{color:inherit}
.tp-root p{margin:0}
.tp-section{position:relative;background:var(--s-bg);color:var(--s-text);padding-top:var(--sec-pt);padding-bottom:var(--sec-pb);border-bottom:var(--sec-div) solid var(--s-text);margin-top:var(--tp-gap)}
.tp-section:first-child{margin-top:0}
.tp-page{max-width:var(--tp-page-width);margin:0 auto;padding-left:24px;padding-right:24px}
.tp-full{width:100%}
.tp-root .tp-btn{display:inline-block;padding:10px 20px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none;border:2px solid var(--s-btn-bg);border-radius:var(--tp-btn-radius);background:var(--s-btn-bg);color:var(--s-btn-text);text-transform:var(--tp-btn-case)}
.tp-root .tp-btn.outline{background:transparent;color:var(--s-btn-bg)}
.tp-rich a{text-decoration:underline}
.tp-ph-blue{background:linear-gradient(135deg,#a9bdff,#4e72e6)}
.tp-ph-green{background:linear-gradient(135deg,#c8f5a5,#4fa83d)}
.tp-ph-sand{background:linear-gradient(135deg,#f1e4cc,#c9a56b)}
.tp-ph-dark{background:linear-gradient(135deg,#3a3f4b,#101114)}
.tp-img{display:block;width:100%;height:100%;object-fit:cover}
.tp-media{border-radius:var(--tp-radius);overflow:hidden}

.tp-announce{text-align:center;font-size:.9em;padding:0 24px}
.tp-announce a{text-decoration:none}
.tp-header-row{display:flex;align-items:center;gap:24px;flex-wrap:wrap}
.tp-logo{font-family:var(--tp-font-heading);font-weight:var(--tp-heading-weight);font-size:1.4em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tp-nav{display:flex;gap:20px;flex:1;flex-wrap:wrap}
.tp-nav a{text-decoration:none}
.tp-tools{display:flex;gap:12px;align-items:center}
.tp-search{padding:6px 12px;border:1px solid var(--s-text);border-radius:var(--tp-radius);background:transparent;color:inherit;font:inherit}
.tp-sticky{position:sticky;top:0;z-index:3}

.tp-slides{position:relative;overflow:hidden}
.tp-slide{position:relative;display:flex;align-items:center;padding:48px 0}
.tp-h-small{min-height:320px}.tp-h-medium{min-height:460px}.tp-h-large{min-height:600px}
.tp-slide-bg{position:absolute;inset:0}
.tp-slide-body{position:relative;z-index:1;width:100%;color:var(--b-text,var(--s-text))}
.tp-slide-body.center{text-align:center}
.tp-slide-body h2{font-size:2.6em;max-width:16em}
.tp-slide-body h2.tp-h-small{font-size:1.9em;font-weight:400}
.tp-slide-body.center h2{margin-left:auto;margin-right:auto}
.tp-slide-body p{margin-top:12px;max-width:34em;font-size:1.1em}
.tp-slide-body.center p{margin-left:auto;margin-right:auto}
.tp-slide-body .tp-btn{margin-top:20px}
.tp-dots{position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:center;gap:6px;z-index:2}
.tp-dot{width:8px;height:8px;border-radius:50%;background:currentColor;opacity:.4}
.tp-dot.on{opacity:1}

.tp-h2{font-size:1.8em;margin-bottom:24px}
.tp-grid{display:grid;gap:20px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
@media (max-width:700px){.tp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.tp-card{border-radius:var(--tp-radius);overflow:hidden}
.tp-card .tp-ph{aspect-ratio:1/1}
.tp-card .tp-card-title{font-weight:600;margin-top:8px}
.tp-card .tp-price{opacity:.8}
.tp-card .tp-btn{margin-top:8px;padding:6px 12px;font-size:.9em}
.tp-center{text-align:center}
.tp-rt{max-width:40em;margin:0 auto}
.tp-rt p{margin-top:12px}
.tp-rt .tp-btn{margin-top:20px}
.tp-iwt{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center}
.tp-iwt.right .tp-media{order:2}
.tp-iwt .tp-media{aspect-ratio:4/3}
@media (max-width:700px){.tp-iwt{grid-template-columns:1fr}.tp-iwt.right .tp-media{order:0}}
.tp-iwt p{margin-top:12px}.tp-iwt .tp-btn{margin-top:20px}
.tp-icons{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));text-align:center}
.tp-icons svg{width:32px;height:32px;margin-bottom:8px}
.tp-icons p{opacity:.85;margin-top:4px}
.tp-col p{margin-top:8px}
.tp-news{max-width:34em;margin:0 auto;text-align:center}
.tp-news p{margin-top:8px}
.tp-news form{display:flex;gap:8px;margin-top:16px;justify-content:center;flex-wrap:wrap}
.tp-news input{flex:1;min-width:180px;padding:10px 12px;border:1px solid var(--s-text);border-radius:var(--tp-btn-radius);background:transparent;color:inherit;font:inherit}
.tp-main{max-width:56em;margin:0 auto;padding:0 24px}
.tp-main.wide{max-width:var(--tp-page-width)}
.tp-main h1{font-size:2.2em;margin-bottom:8px}
.tp-main .ctx{opacity:.7;margin-bottom:24px}
.tp-sample{display:grid;gap:16px}
.tp-row{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--s-text);opacity:.9}
.tp-footer-row{display:flex;gap:24px;flex-wrap:wrap;justify-content:space-between;align-items:center}
.tp-footer-links{display:flex;gap:20px;flex-wrap:wrap}
.tp-footer-links a{text-decoration:none}
.tp-copy{opacity:.8;font-size:.9em}

/* seções do tema Avallio */
.tp-product-ph{position:relative;display:flex;align-items:center;justify-content:center}
.tp-product-ph span{font-size:.8em;opacity:.7;background:rgba(255,255,255,.7);color:#111;padding:4px 8px;border-radius:999px}
.tp-eyebrow{text-transform:uppercase;letter-spacing:.2em;font-size:.75em;opacity:.75;margin-bottom:12px}
.tp-hero{position:relative;display:flex;align-items:center;padding:64px 0}
.tp-hero.has-image{color:#fff}
.tp-hero-shade{position:absolute;inset:0;background:rgba(0,0,0,.35)}
.tp-hero-body{position:relative;z-index:1;width:100%}
.tp-hero-body.center{text-align:center}
.tp-hero-body h2{font-size:2.8em;max-width:14em;letter-spacing:-.02em}
.tp-hero-body.center h2{margin-left:auto;margin-right:auto}
.tp-hero-text{margin-top:16px;max-width:34em;opacity:.85}
.tp-hero-body.center .tp-hero-text{margin-left:auto;margin-right:auto}
.tp-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
.tp-hero-body.center .tp-hero-actions{justify-content:center}
.tp-row-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px}
.tp-row-head .tp-h2{margin-bottom:0}
.tp-link{text-decoration:underline;text-underline-offset:4px;font-size:.95em}
.tp-sub{opacity:.7;margin-top:4px;font-size:.95em}
.tp-row-head+.tp-grid{margin-top:24px}
.tp-card .tp-tall{aspect-ratio:11/14}
.tp-card-row{display:flex;justify-content:space-between;gap:8px;margin-top:8px}
.tp-card-row .tp-card-title{margin-top:0;font-weight:400}
.tp-banner{position:relative;aspect-ratio:4/3;border-radius:var(--tp-radius);overflow:hidden;color:#fff}
.tp-banner .tp-ph,.tp-banner .tp-img{position:absolute;inset:0;height:100%}
.tp-banner-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.65),rgba(0,0,0,.1) 60%,transparent)}
.tp-banner-body{position:absolute;left:0;right:0;bottom:0;padding:24px}
.tp-banner-body h3{font-size:1.5em}
.tp-banner-body p{margin-top:4px;opacity:.9}
.tp-banner-body .tp-link{display:inline-block;margin-top:12px;font-weight:600}
.tp-review{border:1px solid color-mix(in srgb,var(--s-text) 15%,transparent);border-radius:var(--tp-radius);padding:24px;display:flex;flex-direction:column}
.tp-stars{display:flex;gap:2px}
.tp-stars svg{width:16px;height:16px}
.tp-review-text{margin-top:16px;flex:1}
.tp-review-name{margin-top:24px;font-weight:600;font-size:.9em}
.tp-review-city{opacity:.7;font-size:.85em}
.tp-faq{display:grid;grid-template-columns:1fr 2fr;gap:40px}
@media (max-width:700px){.tp-faq{grid-template-columns:1fr}}
.tp-faq-list details{border-top:1px solid color-mix(in srgb,var(--s-text) 15%,transparent);padding:16px 0}
.tp-faq-list details:last-child{border-bottom:1px solid color-mix(in srgb,var(--s-text) 15%,transparent)}
.tp-faq-list summary{display:flex;justify-content:space-between;gap:16px;cursor:pointer;font-weight:500;list-style:none}
.tp-faq-list summary::-webkit-details-marker{display:none}
.tp-faq-list summary span{opacity:.6;font-size:1.3em;line-height:1}
.tp-faq-list details[open] summary span{transform:rotate(45deg)}
.tp-faq-list details p{margin-top:12px;opacity:.8}
.tp-note{margin-top:12px;font-size:.8em;opacity:.6}
.tp-html{max-width:56em;margin:0 auto}
.tp-html img{max-width:100%}

/* realces do editor */
.inspect .tp-section{cursor:pointer}
.inspect .tp-section:hover{outline:1px solid var(--color-accent);outline-offset:-1px}
.tp-section.is-selected{outline:2px solid var(--color-accent);outline-offset:-2px}
.inspect [data-block-id]:hover{outline:1px dashed var(--color-accent);outline-offset:2px}
[data-block-id].is-block-selected{outline:2px solid var(--color-accent);outline-offset:2px}
.tp-tag{position:absolute;top:0;left:0;z-index:6;background:var(--color-accent);color:var(--color-on-accent);font:600 12px/1 var(--font-sans);padding:5px 8px;border-bottom-right-radius:var(--radius-sm)}
.tp-toolbar{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:6;display:flex;gap:4px;background:var(--color-bg);color:var(--color-text);border-radius:var(--radius-pill);box-shadow:var(--shadow-pop);padding:4px}
.tp-toolbar button{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer}
.tp-toolbar button:hover{background:var(--color-surface)}
.tp-toolbar button:focus-visible{outline:2px solid var(--color-accent);outline-offset:1px}
.tp-toolbar svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tp-empty{padding:48px 24px;text-align:center;opacity:.6}
`;
