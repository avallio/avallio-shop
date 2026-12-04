import { ArrowUturnLeft, ChatBubbleLeftRight, EyeSlash, ShieldCheck, SquaresPlus, Star, StarSolid, Trash, TruckFast } from "@medusajs/icons";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { sanitizeHtml } from "../../../../../lib/thema/html";
import { schemeOf } from "../../../../../lib/thema/ops";
import { parseRich } from "../../../../../lib/thema/richtext";
import { sectionDef } from "../../../../../lib/thema/schema";
import { useStoreCollections } from "../store-collections";
import { templateLabel } from "../../../../../lib/thema/templates";
import type { Block, Ref, Section, Selection, ThemeContent } from "../../../../../lib/thema/types";
import { safeHref } from "../../../../../lib/thema/url";
import { PLACEHOLDER_CYCLE, SAMPLE_PRODUCTS } from "./sample";

export interface PreviewCtx {
  content: ThemeContent;
  templateKey: string;
  resource?: string;
  /** No editor: seleção, realces e barra flutuante. Fora dele (página "Ver") nada disso aparece. */
  interactive: boolean;
  inspector: boolean;
  selection: Selection | null;
  onSelect?: (sel: Selection) => void;
  actions?: { duplicate: (ref: Ref) => void; toggleHidden: (ref: Ref) => void; remove: (ref: Ref) => void };
}

const FONTS = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, Menlo, Consolas, monospace',
} as const;

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback = 0): number => (typeof v === "number" ? v : fallback);

function Rich({ text }: { text: string }) {
  return (
    <span className="tp-rich">
      {parseRich(text).map((t, i) => {
        if (t.t === "br") return <br key={i} />;
        if (t.t === "b") return <strong key={i}>{t.v}</strong>;
        if (t.t === "i") return <em key={i}>{t.v}</em>;
        if (t.t === "a") return <a key={i} href={t.href}>{t.v}</a>;
        return <span key={i}>{t.v}</span>;
      })}
    </span>
  );
}

/** Fundo pronto (ph:blue), foto de produto da loja (product:N, aqui um degradê com etiqueta) ou imagem https. */
function Media({ value, className = "" }: { value: string; className?: string }) {
  if (value.startsWith("ph:")) return <div className={`tp-ph tp-ph-${value.slice(3)} ${className}`} style={{ width: "100%", height: "100%" }} />;
  if (value.startsWith("product:")) {
    const n = Number(value.slice(8)) || 1;
    return (
      <div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[(n - 1) % 4]} tp-product-ph ${className}`} style={{ width: "100%", height: "100%" }}>
        <span>Foto do produto {n}</span>
      </div>
    );
  }
  return <img className={`tp-img ${className}`} src={value} alt="" />;
}

function Button({ label, href, outline }: { label: string; href: string; outline?: boolean }) {
  if (!label) return null;
  return (
    <a className={`tp-btn${outline ? " outline" : ""}`} href={safeHref(href)}>
      {label}
    </a>
  );
}

const visible = (blocks: Block[]) => blocks.filter((b) => !b.hidden);

/** Moldura de uma seção: variáveis de cor e espaçamento, realce, etiqueta e barra flutuante. */
function SectionFrame({ section, ctx, children, className = "" }: { section: Section; ctx: PreviewCtx; children: ReactNode; className?: string }) {
  const scheme = schemeOf(ctx.content, section.settings.scheme);
  const def = sectionDef(section.type);
  const selected = ctx.selection?.sectionId === section.id;
  const customCss = str(section.settings.css).replace(/</g, "").replace(/@import[^;]*;?/gi, "");
  const style = {
    "--s-bg": scheme.bg,
    "--s-text": scheme.text,
    "--s-accent": scheme.accent,
    "--s-btn-bg": scheme.buttonBg,
    "--s-btn-text": scheme.buttonText,
    "--sec-pt": `${num(section.settings.paddingTop)}px`,
    "--sec-pb": `${num(section.settings.paddingBottom)}px`,
    "--sec-div": `${num(section.settings.divider)}px`,
  } as CSSProperties;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault(); // os links da vitrine de teste não levam a lugar nenhum
    if (!ctx.interactive) return;
    e.stopPropagation();
    if (!ctx.inspector) return;
    const el = (e.target as Element).closest?.("[data-block-id]");
    const blockId = el?.getAttribute("data-block-id") ?? undefined;
    ctx.onSelect?.({ sectionId: section.id, blockId });
  };

  const ref: Ref = { sectionId: section.id };
  return (
    <div
      id={`sec-${section.id}`}
      data-section-id={section.id}
      data-type={section.type}
      className={`tp-section${selected ? " is-selected" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      onClick={onClick}
    >
      {customCss.trim() ? <style dangerouslySetInnerHTML={{ __html: `#sec-${section.id}{${customCss}}` }} /> : null}
      {ctx.interactive && selected ? <span className="tp-tag">{def?.label ?? section.type}</span> : null}
      {ctx.interactive && selected && ctx.actions && !def?.fixed ? (
        <div className="tp-toolbar" role="toolbar" aria-label={`Ações da seção ${def?.label ?? ""}`}>
          <button type="button" aria-label="Duplicar seção" onClick={(e) => { e.stopPropagation(); ctx.actions?.duplicate(ref); }}>
            <SquaresPlus aria-hidden />
          </button>
          <button type="button" aria-label="Ocultar seção" onClick={(e) => { e.stopPropagation(); ctx.actions?.toggleHidden(ref); }}>
            <EyeSlash aria-hidden />
          </button>
          <button type="button" aria-label="Remover seção" onClick={(e) => { e.stopPropagation(); ctx.actions?.remove(ref); }}>
            <Trash aria-hidden />
          </button>
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** Envolve um bloco para o inspetor poder selecioná-lo. */
function BlockBox({ block, ctx, children, className }: { block: Block; ctx: PreviewCtx; children: ReactNode; className?: string }) {
  const selected = ctx.selection?.blockId === block.id;
  return (
    <div data-block-id={block.id} className={`${selected ? "is-block-selected " : ""}${className ?? ""}`}>
      {children}
    </div>
  );
}

function Inner({ section, children }: { section: Section; children: ReactNode }) {
  return <div className={section.settings.width === "full" ? "tp-full" : "tp-page"}>{children}</div>;
}

function useRotation(count: number, seconds: number, enabled: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!enabled || count < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % count), Math.max(1, seconds) * 1000);
    return () => clearInterval(t);
  }, [count, seconds, enabled]);
  return Math.min(i, Math.max(0, count - 1));
}

function AnnouncementBar({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const blocks = visible(section.blocks);
  const auto = useRotation(blocks.length, num(section.settings.interval, 5), true);
  const picked = ctx.selection?.blockId ? blocks.findIndex((b) => b.id === ctx.selection?.blockId) : -1;
  const current = blocks[picked >= 0 ? picked : auto];
  return (
    <SectionFrame section={section} ctx={ctx}>
      {current ? (
        <BlockBox block={current} ctx={ctx}>
          <p className="tp-announce">
            {str(current.settings.link) ? <a href={safeHref(str(current.settings.link))}>{str(current.settings.text)}</a> : str(current.settings.text)}
          </p>
        </BlockBox>
      ) : (
        <p className="tp-announce" style={{ opacity: 0.6 }}>Nenhum aviso visível</p>
      )}
    </SectionFrame>
  );
}

function Header({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = ctx.content.settings;
  return (
    <SectionFrame section={section} ctx={ctx} className={section.settings.sticky ? "tp-sticky" : ""}>
      <Inner section={section}>
        <div className="tp-header-row">
          <span className="tp-logo" style={section.settings.logoPosition === "center" ? { order: 1, flex: 1, textAlign: "center" } : undefined}>
            {section.settings.logoImage ? <img src={str(section.settings.logoImage)} alt="" className="tp-logo-img" /> : "Loja"}
          </span>
          <nav className="tp-nav" aria-label="Menu da vitrine" style={section.settings.logoPosition === "center" ? { flex: "none" } : undefined}>
            {visible(section.blocks).map((b) => (
              <BlockBox key={b.id} block={b} ctx={ctx}>
                <a href={safeHref(str(b.settings.link))}>{str(b.settings.label)}</a>
              </BlockBox>
            ))}
          </nav>
          <div className="tp-tools" style={section.settings.logoPosition === "center" ? { order: 2 } : undefined}>
            {section.settings.search ? <input className="tp-search" placeholder={ctx.content.copy.searchPlaceholder} aria-label="Buscar" readOnly /> : null}
            <a href="/cart">{ctx.content.copy.cartLabel}</a>
          </div>
        </div>
      </Inner>
    </SectionFrame>
  );
}

function Slideshow({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const slides = visible(section.blocks);
  const auto = useRotation(slides.length, num(section.settings.interval, 6), section.settings.autoplay === true);
  const picked = ctx.selection?.blockId ? slides.findIndex((b) => b.id === ctx.selection?.blockId) : -1;
  const idx = picked >= 0 ? picked : auto;
  const slide = slides[idx];
  const heightClass = `tp-h-${str(section.settings.height, "medium")}`;
  if (!slide) {
    return (
      <SectionFrame section={section} ctx={ctx}>
        <p className="tp-empty">Adicione um slide para ver a apresentação.</p>
      </SectionFrame>
    );
  }
  const st = slide.settings;
  const scheme = schemeOf(ctx.content, st.scheme);
  const overlay: CSSProperties =
    st.mediaType === "color" ? ({ "--b-text": scheme.text } as CSSProperties) : ({ "--b-text": "var(--s-text)" } as CSSProperties);
  return (
    <SectionFrame section={section} ctx={ctx}>
      <div className="tp-slides" aria-roledescription="carrossel">
        <BlockBox block={slide} ctx={ctx}>
          <div className={`tp-slide ${heightClass}`} style={overlay}>
            <div className="tp-slide-bg" style={st.mediaType === "color" ? { background: scheme.bg } : undefined}>
              {st.mediaType === "image" ? <Media value={str(st.image, "ph:blue")} /> : null}
            </div>
            <div className={`tp-slide-body ${st.align === "center" ? "center" : ""}`}>
              <div className="tp-page">
                {str(st.eyebrow) ? <p style={{ textTransform: "uppercase", letterSpacing: "0.2em", fontSize: "0.75em", marginBottom: 12 }}>{str(st.eyebrow)}</p> : null}
                <h2 className={st.headingSize === "small" ? "tp-h-small" : undefined}>{str(st.heading)}</h2>
                <p><Rich text={str(st.body)} /></p>
                <Button label={str(st.buttonLabel)} href={str(st.buttonLink)} />
              </div>
            </div>
          </div>
        </BlockBox>
        {slides.length > 1 ? (
          <div className="tp-dots" aria-hidden>
            {slides.map((b, i) => <span key={b.id} className={`tp-dot${i === idx ? " on" : ""}`} />)}
          </div>
        ) : null}
      </div>
    </SectionFrame>
  );
}

function Hero({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  const center = s.align === "center";
  return (
    <SectionFrame section={section} ctx={ctx}>
      <div className={`tp-hero tp-h-${str(s.height, "medium")}${s.useImage ? " has-image" : ""}`}>
        {s.useImage ? <div className="tp-slide-bg"><Media value={str(s.image, "ph:dark")} /><div className="tp-hero-shade" /></div> : null}
        <div className={`tp-hero-body tp-page${center ? " center" : ""}`}>
          {str(s.eyebrow) ? <p className="tp-eyebrow">{str(s.eyebrow)}</p> : null}
          <h2>{str(s.heading)}</h2>
          {str(s.body) ? <p className="tp-hero-text">{str(s.body)}</p> : null}
          <div className="tp-hero-actions">
            <Button label={str(s.primaryLabel)} href={str(s.primaryLink)} />
            <Button label={str(s.secondaryLabel)} href={str(s.secondaryLink)} outline />
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}

const SAMPLE_CATEGORIES = ["Camisetas", "Moletons", "Calças", "Acessórios", "Shorts", "Jaquetas", "Vestidos", "Calçados"];

function CategoryList({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const count = num(section.settings.count, 4);
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-row-head">
          {str(section.settings.heading) ? <h2 className="tp-h2">{str(section.settings.heading)}</h2> : <span />}
          {section.settings.showAll !== false ? <a href="/store" className="tp-link">{ctx.content.copy.viewAll}</a> : null}
        </div>
        <div className="tp-grid" style={{ "--cols": Math.min(4, count) } as CSSProperties}>
          {SAMPLE_CATEGORIES.slice(0, count).map((name, i) => (
            <a key={name} className="tp-card" href="/store">
              <div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[i % 4]} tp-tall`} />
              <p className="tp-card-title">{name}</p>
            </a>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function ProductGrid({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  const count = num(s.count, 8);
  const items = s.source === "title" ? [...SAMPLE_PRODUCTS].sort((a, b) => a.title.localeCompare(b.title)) : SAMPLE_PRODUCTS;
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-row-head">
          <div>
            {str(s.heading) ? <h2 className="tp-h2" style={{ marginBottom: 0 }}>{str(s.heading)}</h2> : null}
            {str(s.subheading) ? <p className="tp-sub">{str(s.subheading)}</p> : null}
          </div>
          <a href="/store" className="tp-link">{ctx.content.copy.viewAll}</a>
        </div>
        <div className="tp-grid" style={{ "--cols": 4, marginTop: 24 } as CSSProperties}>
          {items.slice(0, count).map((p, i) => (
            <div key={p.id} className="tp-card">
              <div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[i % 4]} tp-tall`} />
              <div className="tp-card-row">
                <p className="tp-card-title">{p.title}</p>
                {s.price !== false ? <p className="tp-price">{p.price}</p> : null}
              </div>
            </div>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function BannerPair({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const blocks = visible(section.blocks);
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-grid" style={{ "--cols": Math.max(1, blocks.length) } as CSSProperties}>
          {blocks.map((b) => (
            <BlockBox key={b.id} block={b} ctx={ctx} className="tp-banner">
              <Media value={str(b.settings.image, "product:1")} />
              <div className="tp-banner-shade" />
              <div className="tp-banner-body">
                {str(b.settings.eyebrow) ? <p className="tp-eyebrow">{str(b.settings.eyebrow)}</p> : null}
                <h3>{str(b.settings.heading)}</h3>
                <p>{str(b.settings.text)}</p>
                {str(b.settings.buttonLabel) ? <a href={safeHref(str(b.settings.link))} className="tp-link">{str(b.settings.buttonLabel)}</a> : null}
              </div>
            </BlockBox>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function Testimonials({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  const blocks = visible(section.blocks);
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-center">
          {str(s.heading) ? <h2 className="tp-h2" style={{ marginBottom: 0 }}>{str(s.heading)}</h2> : null}
          {str(s.subheading) ? <p className="tp-sub">{str(s.subheading)}</p> : null}
        </div>
        <div className="tp-grid" style={{ "--cols": Math.min(3, Math.max(1, blocks.length)), marginTop: 32 } as CSSProperties}>
          {blocks.map((b) => (
            <BlockBox key={b.id} block={b} ctx={ctx} className="tp-review">
              <div className="tp-stars" aria-label={`${num(b.settings.stars, 5)} de 5`}>
                {Array.from({ length: num(b.settings.stars, 5) }).map((_, i) => <StarSolid key={i} aria-hidden />)}
              </div>
              <p className="tp-review-text">“{str(b.settings.text)}”</p>
              <p className="tp-review-name">{str(b.settings.name)}</p>
              <p className="tp-review-city">{str(b.settings.city)}</p>
            </BlockBox>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function Faq({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-faq">
          <div>
            {str(s.heading) ? <h2 className="tp-h2" style={{ marginBottom: 0 }}>{str(s.heading)}</h2> : null}
            <p className="tp-sub">
              {str(s.subheading)} {str(s.contactLabel) ? <a href={safeHref(str(s.contactLink))} className="tp-link">{str(s.contactLabel)}</a> : null}
            </p>
          </div>
          <div className="tp-faq-list">
            {visible(section.blocks).map((b) => (
              <BlockBox key={b.id} block={b} ctx={ctx}>
                <details open={ctx.selection?.blockId === b.id}>
                  <summary>{str(b.settings.question)}<span aria-hidden>+</span></summary>
                  <p>{str(b.settings.answer)}</p>
                </details>
              </BlockBox>
            ))}
          </div>
        </div>
      </Inner>
    </SectionFrame>
  );
}

function CustomHtml({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-html" dangerouslySetInnerHTML={{ __html: sanitizeHtml(str(section.settings.html)) }} />
      </Inner>
    </SectionFrame>
  );
}

function CollectionList({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const cols = Number(section.settings.columns) || 3;
  const collections = useStoreCollections();
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        {str(section.settings.heading) ? <h2 className="tp-h2">{str(section.settings.heading)}</h2> : null}
        <div className="tp-grid" style={{ "--cols": cols } as CSSProperties}>
          {collections.slice(0, cols === 4 ? 4 : 3).map((c, i) => (
            <a key={c.handle} className="tp-card" href={`/collections/${c.handle}`}>
              <div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[i % 4]}`} />
              <p className="tp-card-title">{c.title}</p>
            </a>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function FeaturedCollection({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const count = num(section.settings.count, 4);
  const collections = useStoreCollections();
  const latest = section.settings.collection === "latest";
  const all = section.settings.collection === "all";
  const label = latest ? "" : all ? "Todas as coleções" : (collections.find((c) => c.handle === section.settings.collection)?.title ?? "");
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        {str(section.settings.heading) ? <h2 className="tp-h2">{str(section.settings.heading)}</h2> : null}
        <div className="tp-grid" style={{ "--cols": 4 } as CSSProperties}>
          {SAMPLE_PRODUCTS.slice(0, count).map((p, i) => (
            <div key={p.id} className="tp-card">
              <div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[i % 4]}`} />
              <p className="tp-card-title">{p.title}</p>
              {section.settings.price ? <p className="tp-price">{p.price}</p> : null}
              <a className="tp-btn" href={`/products/${p.id}`}>{ctx.content.copy.addToCart}</a>
            </div>
          ))}
        </div>
        <p className="tp-center" style={{ marginTop: 24 }}>
          <a className="tp-btn outline" href={latest || all ? "/store" : `/collections/${str(section.settings.collection)}`}>{ctx.content.copy.viewAll}{label ? `: ${label}` : ""}</a>
        </p>
      </Inner>
    </SectionFrame>
  );
}

function RichText({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className={`tp-rt ${s.align === "center" ? "tp-center" : ""}`}>
          {str(s.heading) ? <h2 className="tp-h2">{str(s.heading)}</h2> : null}
          <p><Rich text={str(s.body)} /></p>
          <Button label={str(s.buttonLabel)} href={str(s.buttonLink)} />
        </div>
      </Inner>
    </SectionFrame>
  );
}

function ImageWithText({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className={`tp-iwt ${s.side === "right" ? "right" : ""}`}>
          <div className="tp-media"><Media value={str(s.image, "ph:blue")} /></div>
          <div>
            {str(s.eyebrow) ? <p className="tp-eyebrow">{str(s.eyebrow)}</p> : null}
            <h2 className="tp-h2" style={{ marginBottom: 0 }}>{str(s.heading)}</h2>
            <p><Rich text={str(s.body)} /></p>
            <Button label={str(s.buttonLabel)} href={str(s.buttonLink)} />
          </div>
        </div>
      </Inner>
    </SectionFrame>
  );
}

const ICON_MAP = { truck: TruckFast, shield: ShieldCheck, headset: ChatBubbleLeftRight, return: ArrowUturnLeft, star: Star } as const;

function IconsWithText({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        {str(section.settings.heading) ? <h2 className="tp-h2 tp-center">{str(section.settings.heading)}</h2> : null}
        <div className="tp-icons">
          {visible(section.blocks).map((b) => {
            const Icon = ICON_MAP[str(b.settings.icon) as keyof typeof ICON_MAP] ?? Star;
            return (
              <BlockBox key={b.id} block={b} ctx={ctx}>
                <Icon aria-hidden />
                <h3>{str(b.settings.title)}</h3>
                <p>{str(b.settings.text)}</p>
              </BlockBox>
            );
          })}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function Multicolumn({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const blocks = visible(section.blocks);
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        {str(section.settings.heading) ? <h2 className="tp-h2">{str(section.settings.heading)}</h2> : null}
        <div className="tp-grid" style={{ "--cols": Math.max(1, blocks.length) } as CSSProperties}>
          {blocks.map((b) => (
            <BlockBox key={b.id} block={b} ctx={ctx} className="tp-col">
              <h3>{str(b.settings.title)}</h3>
              <p><Rich text={str(b.settings.text)} /></p>
            </BlockBox>
          ))}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function Newsletter({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const s = section.settings;
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-news">
          <h2 className="tp-h2" style={{ marginBottom: 0 }}>{str(s.heading)}</h2>
          <p>{str(s.subheading)}</p>
          <form onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder={str(s.placeholder)} aria-label={str(s.placeholder)} readOnly />
            <button type="button" className="tp-btn">{str(s.buttonLabel) || ctx.content.copy.subscribe}</button>
          </form>
          {str(s.note) ? <p className="tp-note">{str(s.note)}</p> : null}
        </div>
      </Inner>
    </SectionFrame>
  );
}

function MainContent({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  const key = ctx.templateKey;
  const sub = templateLabel(key, ctx.resource);
  const heading = str(section.settings.heading) || sub;
  let sample: ReactNode;
  if (key === "product") {
    sample = (
      <div className="tp-iwt">
        <div className="tp-media"><div className="tp-ph tp-ph-blue" style={{ width: "100%", height: "100%" }} /></div>
        <div>
          <p className="tp-price" style={{ fontSize: "1.4em" }}>R$ 89,90</p>
          <p style={{ marginTop: 12 }}>Descrição de exemplo do produto, só para mostrar como a página fica.</p>
          <a className="tp-btn" href="/cart" style={{ marginTop: 20 }}>{ctx.content.copy.addToCart}</a>
        </div>
      </div>
    );
  } else if (key === "collection" || key === "collections-list" || key === "search") {
    sample = (
      <div className="tp-grid" style={{ "--cols": 4 } as CSSProperties}>
        {SAMPLE_PRODUCTS.slice(0, 4).map((p, i) => (
          <div key={p.id} className="tp-card"><div className={`tp-ph tp-ph-${PLACEHOLDER_CYCLE[i % 4]}`} /><p className="tp-card-title">{p.title}</p><p className="tp-price">{p.price}</p></div>
        ))}
      </div>
    );
  } else if (key === "cart") {
    sample = (
      <div className="tp-sample">
        {SAMPLE_PRODUCTS.slice(0, 2).map((p) => <div key={p.id} className="tp-row"><span>{p.title}</span><span>{p.price}</span></div>)}
        <a className="tp-btn" href="/checkout">Finalizar compra</a>
      </div>
    );
  } else if (key === "checkout" || key === "password" || key === "gift-card") {
    sample = (
      <div className="tp-sample" style={{ maxWidth: 360 }}>
        <input className="tp-search" placeholder="E-mail" aria-label="E-mail" readOnly />
        <input className="tp-search" placeholder={key === "password" ? "Senha" : "Nome completo"} aria-label="Campo de exemplo" readOnly />
        <button type="button" className="tp-btn">Continuar</button>
      </div>
    );
  } else {
    sample = (
      <div className="tp-sample">
        <p>Este é um texto de exemplo para mostrar como o conteúdo desta página aparece no tema.</p>
        <p>Troque os textos e as cores nas configurações para ver o resultado aqui ao lado.</p>
      </div>
    );
  }
  return (
    <SectionFrame section={section} ctx={ctx}>
      <div className={`tp-main${section.settings.contentWidth === "wide" ? " wide" : ""}`}>
        <h1>{heading}</h1>
        <p className="ctx">{sub}</p>
        {sample}
      </div>
    </SectionFrame>
  );
}

/** Agrupa os links do rodapé pelo título de coluna, na ordem em que cada coluna aparece. */
function footerColumns(blocks: Block[]): { title: string; links: Block[] }[] {
  const cols: { title: string; links: Block[] }[] = [];
  for (const b of blocks) {
    const title = str(b.settings.column);
    const col = cols.find((c) => c.title === title);
    if (col) col.links.push(b);
    else cols.push({ title, links: [b] });
  }
  return cols;
}

function Footer({ section, ctx }: { section: Section; ctx: PreviewCtx }) {
  return (
    <SectionFrame section={section} ctx={ctx}>
      <Inner section={section}>
        <div className="tp-footer-row">
          {footerColumns(visible(section.blocks)).map((col) => (
            <nav key={col.title || "_"} className="tp-footer-links" aria-label={col.title || "Links do rodapé"} style={col.title ? { flexDirection: "column", gap: 8 } : undefined}>
              {col.title ? <strong>{col.title}</strong> : null}
              {col.links.map((b) => (
                <BlockBox key={b.id} block={b} ctx={ctx}>
                  <a href={safeHref(str(b.settings.link))}>{str(b.settings.label)}</a>
                </BlockBox>
              ))}
            </nav>
          ))}
          <p className="tp-copy">{str(section.settings.copyright)}</p>
        </div>
      </Inner>
    </SectionFrame>
  );
}

const RENDERERS: Record<string, (p: { section: Section; ctx: PreviewCtx }) => ReactNode> = {
  "announcement-bar": AnnouncementBar,
  header: Header,
  slideshow: Slideshow,
  hero: Hero,
  "category-list": CategoryList,
  "product-grid": ProductGrid,
  "banner-pair": BannerPair,
  testimonials: Testimonials,
  faq: Faq,
  "custom-html": CustomHtml,
  "collection-list": CollectionList,
  "featured-collection": FeaturedCollection,
  "rich-text": RichText,
  "image-with-text": ImageWithText,
  "icons-with-text": IconsWithText,
  multicolumn: Multicolumn,
  newsletter: Newsletter,
  "main-content": MainContent,
  footer: Footer,
};

function renderSection(section: Section, ctx: PreviewCtx) {
  if (section.hidden) return null;
  const R = RENDERERS[section.type];
  return R ? <R key={section.id} section={section} ctx={ctx} /> : null;
}

export function ThemePreview({ ctx }: { ctx: PreviewCtx }) {
  const { content } = ctx;
  const s = content.settings;
  const scheme = schemeOf(content, s.defaultScheme);
  const vars = {
    "--s-bg": scheme.bg,
    "--s-text": scheme.text,
    "--s-accent": scheme.accent,
    "--s-btn-bg": scheme.buttonBg,
    "--s-btn-text": scheme.buttonText,
    "--tp-font-heading": FONTS[(str(s.headingFont, "sans") as keyof typeof FONTS)] ?? FONTS.sans,
    "--tp-font-body": FONTS[(str(s.bodyFont, "sans") as keyof typeof FONTS)] ?? FONTS.sans,
    "--tp-base": `${num(s.baseSize, 16)}px`,
    "--tp-heading-weight": s.headingWeight === "normal" ? 400 : 700,
    "--tp-page-width": `${num(s.pageWidth, 1200)}px`,
    "--tp-gap": `${num(s.sectionGap, 0)}px`,
    "--tp-radius": `${num(s.cornerRadius, 8)}px`,
    "--tp-btn-radius": `${num(s.buttonRadius, 8)}px`,
    "--tp-btn-case": s.buttonUppercase ? "uppercase" : "none",
  } as CSSProperties;

  const body = content.templates[ctx.templateKey] ?? [];
  const outlineButtons = s.buttonStyle === "outline";
  // CSS da loja: o mesmo que a vitrine aplica. Sem "<" nem @import, para não sair do <style>.
  const customCss = str(s.customCss).replace(/</g, "").replace(/@import[^;]*;?/gi, "");
  return (
    <div
      className={`tp-root${ctx.inspector && ctx.interactive ? " inspect" : ""}${outlineButtons ? " tp-outline-buttons" : ""}`}
      style={vars}
    >
      {outlineButtons ? <style dangerouslySetInnerHTML={{ __html: ".tp-root.tp-outline-buttons .tp-btn:not(.outline){background:transparent;color:var(--s-btn-bg)}" }} /> : null}
      {customCss.trim() ? <style dangerouslySetInnerHTML={{ __html: customCss }} /> : null}
      {content.header.map((sec) => renderSection(sec, ctx))}
      {body.map((sec) => renderSection(sec, ctx))}
      {content.footer.map((sec) => renderSection(sec, ctx))}
    </div>
  );
}
