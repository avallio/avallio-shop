import type { CSSProperties, ReactNode } from "react"
import { cache } from "react"
import Image from "next/image"
import { ArrowUturnLeft, ChatBubbleLeftRight, Gift, ReceiptPercent, ShieldCheck, Star, StarSolid, Tag, TruckFast } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading } from "@modules/common/components/ui"
import ProductPreview from "@modules/products/components/product-preview"
import Thumbnail from "@modules/products/components/thumbnail"
import { sanitizeHtml } from "../sanitize-html"
import type { ThemaColorScheme, ThemaSection, ThemaValues } from "../types"
import NewsletterForm from "./newsletter-form"
import ThemaLink from "./thema-link"

type Props = {
  sections: ThemaSection[]
  colorSchemes: ThemaColorScheme[]
  /** Configurações globais do tema: largura da página e botões. */
  settings: ThemaValues
  /** Textos padrão do tema (rótulos de botões etc.). */
  copy: Record<string, string>
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}

const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback)
const num = (value: unknown, fallback: number) => (typeof value === "number" ? value : fallback)
const visible = <T extends { hidden: boolean }>(items: T[]) => items.filter((item) => !item.hidden)

/** Imagens padrão do editor são degradês; URLs vêm do próprio tema já validadas pelo backend. */
const GRADIENTS: Record<string, string> = {
  "ph:blue": "bg-gradient-to-br from-sky-400 to-indigo-600",
  "ph:green": "bg-gradient-to-br from-emerald-300 to-green-700",
  "ph:sand": "bg-gradient-to-br from-amber-100 to-orange-300",
  "ph:dark": "bg-gradient-to-br from-zinc-700 to-zinc-950",
}

const ICONS = {
  truck: TruckFast,
  shield: ShieldCheck,
  headset: ChatBubbleLeftRight,
  return: ArrowUturnLeft,
  star: Star,
  percent: ReceiptPercent,
  tag: Tag,
  box: Gift,
  chat: ChatBubbleLeftRight,
} as const

const HEIGHTS: Record<string, string> = { small: "min-h-[320px]", medium: "min-h-[520px]", large: "min-h-[75vh]" }
/** Mesmas alturas, só a partir de telas pequenas: no celular a altura vem da imagem, sem cortar. */
const HEIGHTS_SMALL: Record<string, string> = {
  small: "small:min-h-[320px]",
  medium: "small:min-h-[520px]",
  large: "small:min-h-[75vh]",
}

/** Classes fixas para o Tailwind encontrar: colunas pelo número de itens, até 4. */
const COLS: Record<number, string> = { 1: "", 2: "small:grid-cols-2", 3: "small:grid-cols-3", 4: "small:grid-cols-4" }
const cols = (count: number) => COLS[Math.min(4, Math.max(1, count))]

const findScheme = (schemes: ThemaColorScheme[], id: unknown) =>
  schemes.find((scheme) => scheme.id === id) ?? schemes[0]

/** "Foto do produto N" no tema: a foto do N-ésimo produto mais recente da loja. Uma busca por renderização. */
const productImages = cache(async (regionId: string): Promise<(string | null)[]> => {
  const {
    response: { products },
  } = await listProducts({ regionId, queryParams: { limit: 8, order: "-created_at", fields: "thumbnail" } })
  return products.map((p) => p.thumbnail ?? null)
})

/** Resolve o valor de um campo de imagem para um endereço real, ou null quando é um degradê. */
export async function resolveImage(src: string, regionId: string): Promise<string | null> {
  if (src.startsWith("product:")) {
    const images = await productImages(regionId)
    return images[(Number(src.slice(8)) || 1) - 1] ?? images[0] ?? null
  }
  return src && !src.startsWith("ph:") ? src : null
}

async function Media({ src, regionId, className }: { src: string; regionId: string; className: string }) {
  const url = await resolveImage(src, regionId)
  if (url?.startsWith("data:")) {
    // Imagem enviada no editor do tema (data URL): vai direto, sem otimização do Next.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" className={`absolute inset-0 h-full w-full object-cover object-center ${className}`} />
  }
  if (url) {
    return <Image src={url} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className={`object-cover object-center ${className}`} />
  }
  return <div className={`absolute inset-0 ${GRADIENTS[src] ?? GRADIENTS["ph:blue"]} ${className}`} />
}

/**
 * Imagem de um slide: a do celular aparece em telas pequenas; sem ela, vale a imagem normal.
 * Com `flow`, a imagem do celular entra no fluxo da página: ocupa a largura toda e aparece inteira.
 */
function SlideMedia({ desktop, mobile, regionId, flow = false }: { desktop: string; mobile: string; regionId: string; flow?: boolean }) {
  if (!mobile) {
    return <Media src={desktop} regionId={regionId} className="" />
  }
  if (flow) {
    return (
      <>
        <div className="absolute inset-0 hidden small:block">
          <Media src={desktop} regionId={regionId} className="" />
        </div>
        <div className="relative w-full small:hidden">
          {mobile.startsWith("data:") ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagem enviada no editor do tema (data URL), sem corte
            <img src={mobile} alt="" className="block h-auto w-full" />
          ) : (
            <Media src={mobile} regionId={regionId} className="" />
          )}
        </div>
      </>
    )
  }
  return (
    <>
      <div className="absolute inset-0 hidden small:block">
        <Media src={desktop} regionId={regionId} className="" />
      </div>
      <div className="absolute inset-0 small:hidden">
        <Media src={mobile} regionId={regionId} className="" />
      </div>
    </>
  )
}

const Title = ({ value, className = "" }: { value: string; className?: string }) =>
  value ? (
    <Heading level="h2" className={`text-2xl leading-8 font-normal ${className}`}>
      {value}
    </Heading>
  ) : null

const Eyebrow = ({ value }: { value: string }) =>
  value ? <p className="text-xs uppercase tracking-[0.2em] opacity-75">{value}</p> : null

const Paragraphs = ({ value, className = "mt-3" }: { value: string; className?: string }) => (
  <>
    {value
      .split("\n")
      .filter(Boolean)
      .map((line, index) => (
        <p key={index} className={`${className} leading-relaxed`}>
          {line}
        </p>
      ))}
  </>
)

const buttonStyle = (scheme: ThemaColorScheme | undefined, settings: ThemaValues, outline = false): CSSProperties => {
  const hollow = outline || settings.buttonStyle === "outline"
  return {
    backgroundColor: hollow ? "transparent" : scheme?.buttonBg,
    color: hollow ? scheme?.buttonBg : scheme?.buttonText,
    border: `1px solid ${scheme?.buttonBg}`,
    borderRadius: num(settings.buttonRadius, 8),
    textTransform: settings.buttonUppercase ? "uppercase" : undefined,
  }
}

const Button = ({
  label,
  link,
  scheme,
  settings,
  outline,
  className = "mt-6",
}: {
  label: string
  link: string
  scheme?: ThemaColorScheme
  settings: ThemaValues
  outline?: boolean
  className?: string
}) => {
  if (!label) {
    return null
  }
  return (
    <ThemaLink href={link || "/"} className={`inline-block px-6 py-3 text-sm font-medium ${className}`} style={buttonStyle(scheme, settings, outline)}>
      {label}
    </ThemaLink>
  )
}

const ViewAll = ({ href, copy }: { href: string; copy: Record<string, string> }) => (
  <LocalizedClientLink href={href} className="text-sm underline underline-offset-4">
    {copy.viewAll ?? "Ver tudo"}
  </LocalizedClientLink>
)

/** Moldura comum: cores do esquema, espaçamentos, divisor, largura e CSS da seção (restrito ao id dela). */
const Wrap = ({
  section,
  global,
  scheme,
  anchor,
  children,
}: {
  section: ThemaSection
  global: ThemaValues
  scheme?: ThemaColorScheme
  anchor?: string
  children: ReactNode
}) => {
  const settings = section.settings
  const divider = num(settings.divider, 0)
  const style: CSSProperties = {
    backgroundColor: scheme?.bg,
    color: scheme?.text,
    paddingTop: num(settings.paddingTop, 16),
    paddingBottom: num(settings.paddingBottom, 16),
    borderBottom: divider ? `${divider}px solid ${scheme?.text ?? "currentColor"}1a` : undefined,
  }
  const full = text(settings.width, "page") === "full"
  const css = text(settings.css).replace(/</g, "").replace(/@import[^;]*;?/gi, "")
  return (
    <section id={`sec-${section.id}`} style={style}>
      {css.trim() ? <style dangerouslySetInnerHTML={{ __html: `#sec-${section.id}{${css}}` }} /> : null}
      {anchor ? <span id={anchor} /> : null}
      <div className={full ? "" : "mx-auto px-4 small:px-8"} style={full ? undefined : { maxWidth: num(global.pageWidth, 1200) }}>
        {children}
      </div>
    </section>
  )
}

/** "Coleção em destaque": produtos de uma coleção ou os mais recentes da loja. */
async function FeaturedCollection({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const handle = text(s.collection)
  // "Todas as coleções": uma faixa por coleção da loja, com o nome da coleção como título, igual à vitrine original.
  if (handle === "all") {
    return (
      <>
        {props.collections.map((c) => (
          <FeaturedCollection key={c.id} section={{ ...section, settings: { ...s, collection: c.handle, heading: c.title } }} props={props} />
        ))}
      </>
    )
  }
  const latest = handle === "latest"
  const collection = latest ? undefined : props.collections.find((c) => c.handle === handle)
  if (!latest && !collection) {
    return null
  }
  const {
    response: { products },
  } = await listProducts({
    regionId: props.region.id,
    queryParams: {
      limit: num(s.count, 4),
      ...(collection ? { collection_id: [collection.id] } : { order: "-created_at" }),
    },
  })
  if (!products.length) {
    return null
  }
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)}>
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <Title value={text(s.heading)} />
        <ViewAll href={collection ? `/collections/${collection.handle}` : "/store"} copy={props.copy} />
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 small:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={props.region} hidePrice={s.price === false} />
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

/** "Grade de produtos": os mais recentes ou em ordem alfabética. */
async function ProductGrid({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const {
    response: { products },
  } = await listProducts({
    regionId: props.region.id,
    queryParams: { limit: num(s.count, 8), order: text(s.source) === "title" ? "title" : "-created_at" },
  })
  if (!products.length) {
    return null
  }
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)}>
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <div>
          <Title value={text(s.heading)} />
          {text(s.subheading) ? <p className="txt-small mt-1 opacity-70">{text(s.subheading)}</p> : null}
        </div>
        <ViewAll href="/store" copy={props.copy} />
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-10 small:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={props.region} hidePrice={s.price === false} />
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

/** "Lista de categorias": categorias de primeiro nível com a foto do primeiro produto de cada uma. */
async function CategoryList({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const categories = (await listCategories({ fields: "id,name,handle,parent_category_id" }))
    .filter((c) => !c.parent_category_id)
    .slice(0, num(s.count, 4))
  if (!categories.length) {
    return null
  }
  const thumbnails = await Promise.all(
    categories.map((c) =>
      listProducts({ regionId: props.region.id, queryParams: { category_id: [c.id], limit: 1, fields: "thumbnail" } }).then(
        ({ response }) => response.products[0]?.thumbnail ?? null
      )
    )
  )
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)} anchor="categories">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <Title value={text(s.heading)} />
        {s.showAll !== false ? <ViewAll href="/store" copy={props.copy} /> : null}
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-4">
        {categories.map((category, i) => (
          <li key={category.id}>
            <LocalizedClientLink href={`/categories/${category.handle}`} className="group block">
              <Thumbnail thumbnail={thumbnails[i]} alt="" size="full" />
              <p className="txt-compact-medium mt-4 group-hover:underline">{category.name}</p>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

/**
 * Animação das imagens do fundo do hero, sem JavaScript: cada imagem aparece na sua fatia do ciclo
 * (ciclo = número de imagens × tempo entre imagens) e some no fim da fatia.
 */
function heroSlideKeyframes(id: string, index: number, count: number) {
  const start = (index / count) * 100
  const end = ((index + 1) / count) * 100
  const stops = [
    start > 0 ? "0%{opacity:0}" : "",
    `${start}%{opacity:1}`,
    `${end - 4}%{opacity:1}`,
    `${end}%{opacity:0}`,
    "100%{opacity:0}",
  ]
  return `@keyframes hero-${id}-${index}{${stops.join("")}}`
}

function Hero({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  const center = text(s.align, "center") === "center"
  const slides = visible(section.blocks)
    .map((b) => ({ desktop: text(b.settings.image), mobile: text(b.settings.imageMobile) }))
    .filter((slide) => slide.desktop !== "")
  const withImage = s.useImage === true || slides.length > 0
  // O sombreamento só entra quando há texto ou botão por cima da imagem.
  const hasText = [s.eyebrow, s.heading, s.body, s.primaryLabel, s.secondaryLabel].some((v) => text(v) !== "")
  const cycle = slides.length * num(s.interval, 6)
  return (
    <Wrap section={section} global={props.settings} scheme={scheme}>
      <div className={`relative flex items-center overflow-hidden ${HEIGHTS[text(s.height)] ?? HEIGHTS.medium}`}>
        {slides.length > 1 ? (
          <>
            {slides.map((slide, index) => (
              <div
                key={index}
                className="absolute inset-0"
                style={{ animation: `hero-${section.id}-${index} ${cycle}s linear infinite` }}
              >
                <SlideMedia desktop={slide.desktop} mobile={slide.mobile} regionId={props.region.id} />
              </div>
            ))}
            <style>
              {slides.map((_, index) => heroSlideKeyframes(section.id, index, slides.length)).join("")}
            </style>
          </>
        ) : slides.length === 1 ? (
          <SlideMedia desktop={slides[0].desktop} mobile={slides[0].mobile} regionId={props.region.id} />
        ) : withImage ? (
          <Media src={text(s.image, "ph:dark")} regionId={props.region.id} className="" />
        ) : null}
        {withImage && hasText ? <div className="absolute inset-0 bg-black/35" /> : null}
        <div
          className={`relative mx-auto flex w-full flex-col gap-5 px-6 py-20 ${center ? "items-center text-center" : "items-start"}`}
          style={{ maxWidth: num(props.settings.pageWidth, 1200), color: withImage ? "#ffffff" : undefined }}
        >
          <Eyebrow value={text(s.eyebrow)} />
          <Heading level="h1" className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight small:text-6xl">
            {text(s.heading)}
          </Heading>
          {text(s.body) ? <p className="max-w-xl opacity-80">{text(s.body)}</p> : null}
          <div className={`mt-1 flex flex-col gap-3 xsmall:flex-row ${center ? "justify-center" : ""}`}>
            <Button label={text(s.primaryLabel)} link={text(s.primaryLink)} scheme={withImage ? undefined : scheme} settings={props.settings} className={withImage ? "bg-white text-black" : ""} />
            <Button label={text(s.secondaryLabel)} link={text(s.secondaryLink)} scheme={scheme} settings={props.settings} outline className={withImage ? "border-white text-white" : ""} />
          </div>
        </div>
      </div>
    </Wrap>
  )
}

/** Faixa de benefícios: destaques em linha, com ícone redondo, título e texto, separados por linhas. */
function BenefitStrip({ section, props }: { section: ThemaSection; props: Props }) {
  const items = visible(section.blocks)
  if (!items.length) {
    return null
  }
  const scheme = findScheme(props.colorSchemes, section.settings.scheme)
  const accent = scheme?.accent ?? "#1459E0"
  return (
    <Wrap section={section} global={props.settings} scheme={scheme}>
      <ul className="grid gap-y-6 small:grid-cols-4 small:divide-x small:divide-black/10">
        {items.map((item) => {
          const Icon = ICONS[text(item.settings.icon) as keyof typeof ICONS] ?? Tag
          return (
            <li key={item.id} data-block-id={item.id} className="flex items-center gap-4 small:px-6">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `${accent}1f`, color: accent }}
              >
                <Icon aria-hidden />
              </span>
              <div>
                <p className="font-medium leading-tight">{text(item.settings.title)}</p>
                <p className="txt-small mt-1 opacity-70">{text(item.settings.text)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Wrap>
  )
}

/** Categorias com foto redonda, em uma linha que rola na horizontal, e link para ver todas. */
function CategoryCarousel({ section, props }: { section: ThemaSection; props: Props }) {
  const items = visible(section.blocks)
  if (!items.length) {
    return null
  }
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  return (
    <Wrap section={section} global={props.settings} scheme={scheme}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Title value={text(s.heading)} className="text-3xl small:text-4xl" />
        {text(s.linkLabel) ? (
          <ThemaLink href={text(s.linkLink, "/categories")} className="font-semibold" style={{ color: scheme?.accent }}>
            {text(s.linkLabel)}
          </ThemaLink>
        ) : null}
      </div>
      <ul className="mt-8 flex snap-x gap-6 overflow-x-auto pb-2">
        {items.map((item) => (
          <li key={item.id} data-block-id={item.id} className="w-[130px] shrink-0 snap-start small:w-[150px]">
            <ThemaLink href={text(item.settings.link, "/store")} className="flex flex-col items-center gap-3 text-center">
              <span className="relative block aspect-square w-full overflow-hidden rounded-full border border-black/10">
                <Media src={text(item.settings.image)} regionId={props.region.id} className="" />
              </span>
              <span className="text-sm leading-tight">{text(item.settings.label)}</span>
            </ThemaLink>
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

function BannerPair({ section, props }: { section: ThemaSection; props: Props }) {
  const items = visible(section.blocks)
  if (!items.length) {
    return null
  }
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, section.settings.scheme)}>
      <div className={`grid gap-6 ${cols(items.length)}`}>
        {items.map((b) => (
          <div key={b.id} data-block-id={b.id}>
          <ThemaLink
            href={text(b.settings.link, "/store")}
            className="group relative block aspect-[4/3] overflow-hidden bg-ui-bg-subtle"
            style={{ borderRadius: num(props.settings.cornerRadius, 8) }}
          >
            <Media src={text(b.settings.image, "product:1")} regionId={props.region.id} className="transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white small:p-8">
              <Eyebrow value={text(b.settings.eyebrow)} />
              <Heading level="h3" className="mt-2 text-2xl font-semibold">
                {text(b.settings.heading)}
              </Heading>
              {text(b.settings.text) ? <p className="mt-1 opacity-90">{text(b.settings.text)}</p> : null}
              {text(b.settings.buttonLabel) ? (
                <span className="mt-4 inline-block text-sm font-medium underline underline-offset-4">{text(b.settings.buttonLabel)}</span>
              ) : null}
            </div>
          </ThemaLink>
          </div>
        ))}
      </div>
    </Wrap>
  )
}

function Testimonials({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const items = visible(section.blocks)
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)}>
      <div className="mb-10 flex flex-col items-center text-center">
        <Title value={text(s.heading)} />
        {text(s.subheading) ? <p className="txt-small mt-2 opacity-70">{text(s.subheading)}</p> : null}
      </div>
      <ul className={`grid gap-6 ${cols(Math.min(3, items.length))}`}>
        {items.map((b) => (
          <li key={b.id} data-block-id={b.id} className="flex flex-col border border-current/15 p-6" style={{ borderRadius: num(props.settings.cornerRadius, 8) }}>
            <div className="flex gap-0.5" aria-label={`${num(b.settings.stars, 5)}/5`}>
              {Array.from({ length: num(b.settings.stars, 5) }).map((_, i) => (
                <StarSolid key={i} aria-hidden />
              ))}
            </div>
            <p className="mt-4 flex-1">“{text(b.settings.text)}”</p>
            <div className="mt-6">
              <p className="txt-compact-small-plus">{text(b.settings.name)}</p>
              <p className="txt-compact-small opacity-70">{text(b.settings.city)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

function Faq({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  return (
    <Wrap section={section} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)}>
      <div className="grid gap-10 small:grid-cols-3">
        <div>
          <Title value={text(s.heading)} />
          <p className="txt-small mt-2 opacity-70">
            {text(s.subheading)}{" "}
            {text(s.contactLabel) ? (
              <ThemaLink href={text(s.contactLink, "/contact")} className="underline">
                {text(s.contactLabel)}
              </ThemaLink>
            ) : null}
          </p>
        </div>
        <ul className="divide-y divide-current/15 small:col-span-2">
          {visible(section.blocks).map((b) => (
            <li key={b.id} data-block-id={b.id}>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {text(b.settings.question)}
                  <span aria-hidden className="text-xl leading-none opacity-60 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <Paragraphs value={text(b.settings.answer)} className="mt-3 opacity-80" />
              </details>
            </li>
          ))}
        </ul>
      </div>
    </Wrap>
  )
}

function Newsletter({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  return (
    <Wrap section={section} global={props.settings} scheme={scheme}>
      <div className="flex flex-col items-center gap-4 text-center">
        <Heading level="h2" className="text-2xl font-semibold small:text-3xl">
          {text(s.heading)}
        </Heading>
        {text(s.subheading) ? <p className="max-w-lg opacity-80">{text(s.subheading)}</p> : null}
        <NewsletterForm
          placeholder={text(s.placeholder, "Seu e-mail")}
          buttonLabel={text(s.buttonLabel) || props.copy.subscribe || "Inscrever-se"}
          thanks={text(s.thanks, "Obrigado!")}
          buttonStyle={buttonStyle(scheme, props.settings)}
        />
        {text(s.note) ? <p className="txt-compact-xsmall opacity-60">{text(s.note)}</p> : null}
      </div>
    </Wrap>
  )
}

function renderSection(section: ThemaSection, props: Props) {
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  const items = visible(section.blocks)
  const global = props.settings

  switch (section.type) {
    case "slideshow": {
      // Mostra o primeiro slide. O carrossel ainda não foi portado para a vitrine.
      const slide = items[0]
      if (!slide) return null
      const st = slide.settings
      const slideScheme = findScheme(props.colorSchemes, st.scheme)
      const isColor = text(st.mediaType) === "color"
      const center = text(st.align) === "center"
      // O sombreamento só entra quando há texto ou botão por cima da imagem.
      const hasText = [st.eyebrow, st.heading, st.body, st.buttonLabel].some((v) => text(v) !== "")
      // Com imagem de celular, a imagem define a altura no celular (sem corte); o texto fica abaixo dela.
      // Sem imagem de celular própria, o celular usa a imagem normal (se for enviada), inteira e sem corte.
      const desktopImage = text(st.image)
      const mobileImage = text(st.imageMobile) || (desktopImage.startsWith("data:") ? desktopImage : "")
      const height = text(s.height)
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div
            className={
              mobileImage
                ? `relative flex flex-col overflow-hidden small:flex-row small:items-center ${HEIGHTS_SMALL[height] ?? HEIGHTS_SMALL.medium}`
                : `relative flex items-center overflow-hidden ${HEIGHTS[height] ?? HEIGHTS.medium}`
            }
          >
            {isColor ? (
              <div className="absolute inset-0" style={{ backgroundColor: slideScheme?.bg }} />
            ) : (
              <>
                <SlideMedia desktop={text(st.image)} mobile={mobileImage} regionId={props.region.id} flow={!!mobileImage} />
                {hasText ? (
                  <div className={mobileImage ? "absolute inset-0 hidden bg-black/30 small:block" : "absolute inset-0 bg-black/30"} />
                ) : null}
              </>
            )}
            <div
              className={`relative flex w-full flex-col gap-4 p-8 ${center ? "items-center text-center" : "items-start"}`}
              style={{ color: isColor ? slideScheme?.text : "#ffffff" }}
            >
              <Eyebrow value={text(st.eyebrow)} />
              <Heading
                level="h1"
                className={text(st.headingSize) === "small" ? "text-3xl font-normal" : "text-4xl small:text-6xl font-semibold tracking-tight"}
              >
                {text(st.heading)}
              </Heading>
              <Paragraphs value={text(st.body)} />
              <Button label={text(st.buttonLabel)} link={text(st.buttonLink)} scheme={slideScheme} settings={global} />
            </div>
          </div>
        </Wrap>
      )
    }

    case "hero":
      return <Hero key={section.id} section={section} props={props} />

    case "category-list":
      return <CategoryList key={section.id} section={section} props={props} />

    case "product-grid":
      return <ProductGrid key={section.id} section={section} props={props} />

    case "banner-pair":
      return <BannerPair key={section.id} section={section} props={props} />

    case "testimonials":
      return <Testimonials key={section.id} section={section} props={props} />

    case "faq":
      return <Faq key={section.id} section={section} props={props} />

    case "newsletter":
      return <Newsletter key={section.id} section={section} props={props} />

    case "custom-html":
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(text(s.html)) }} />
        </Wrap>
      )

    case "collection-list":
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className={`mt-6 grid grid-cols-2 gap-6 ${text(s.columns) === "4" ? "small:grid-cols-4" : "small:grid-cols-3"}`}>
            {props.collections.map((collection) => (
              <li key={collection.id}>
                <LocalizedClientLink href={`/collections/${collection.handle}`} className="block border p-6 text-center">
                  {collection.title}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </Wrap>
      )

    case "featured-collection":
      return <FeaturedCollection key={section.id} section={section} props={props} />

    case "login-intro": {
      const logoImage = text(s.logoImage)
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div className={`mx-auto flex max-w-sm flex-col ${text(s.align) === "left" ? "items-start text-left" : "items-center text-center"}`}>
            {logoImage ? <img src={logoImage} alt={text(s.subheading)} className="mb-6 h-24 w-24 rounded-2xl object-cover" /> : null}
            <Title value={text(s.heading)} />
            <p className="mt-2 font-semibold">{text(s.subheading)}</p>
            <Paragraphs value={text(s.body)} className="mt-2" />
          </div>
        </Wrap>
      )
    }

    case "rich-text":
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div className={`flex flex-col ${text(s.align) === "center" ? "items-center text-center" : "items-start"}`}>
            <Title value={text(s.heading)} />
            <Paragraphs value={text(s.body)} />
            <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} settings={global} />
          </div>
        </Wrap>
      )

    case "image-with-text": {
      const media = (
        <div className="relative aspect-[4/5] min-h-[280px] w-full overflow-hidden" style={{ borderRadius: num(global.cornerRadius, 8) }}>
          <Media src={text(s.image)} regionId={props.region.id} className="" />
        </div>
      )
      const body = (
        <div className="flex flex-col items-start justify-center">
          <Eyebrow value={text(s.eyebrow)} />
          <Title value={text(s.heading)} className="mt-3 !text-3xl !font-semibold tracking-tight" />
          <Paragraphs value={text(s.body)} className="mt-4 opacity-80" />
          <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} settings={global} outline />
        </div>
      )
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div className="grid items-center gap-10 small:grid-cols-2 small:gap-16">
            {text(s.side) === "right" ? (
              <>
                {body}
                {media}
              </>
            ) : (
              <>
                {media}
                {body}
              </>
            )}
          </div>
        </Wrap>
      )
    }

    case "benefit-strip":
      return <BenefitStrip key={section.id} section={section} props={props} />

    case "category-carousel":
      return <CategoryCarousel key={section.id} section={section} props={props} />

    case "icons-with-text":
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className={`grid grid-cols-2 gap-x-6 gap-y-8 text-center ${cols(items.length)}`}>
            {items.map((item) => {
              const Icon = ICONS[text(item.settings.icon) as keyof typeof ICONS] ?? Star
              return (
                <li key={item.id} data-block-id={item.id} className="flex flex-col items-center">
                  <Icon aria-hidden />
                  <p className="mt-3 font-medium">{text(item.settings.title)}</p>
                  <Paragraphs value={text(item.settings.text)} className="txt-small mt-1 opacity-70" />
                </li>
              )
            })}
          </ul>
        </Wrap>
      )

    case "multicolumn":
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className={`mt-6 grid gap-6 ${cols(items.length)}`}>
            {items.map((item) => (
              <li key={item.id} data-block-id={item.id}>
                <p className="font-medium">{text(item.settings.title)}</p>
                <Paragraphs value={text(item.settings.text)} />
                {text(item.settings.link) ? (
                  <ThemaLink href={text(item.settings.link)} className="mt-3 inline-block underline">
                    Ver mais
                  </ThemaLink>
                ) : null}
              </li>
            ))}
          </ul>
        </Wrap>
      )

    default:
      // Tipos de cabeçalho e rodapé, que a Nav e o Footer desenham.
      return null
  }
}

/** Desenha as seções de um modelo de página do tema publicado. */
export default function ThemaSections(props: Props) {
  const gap = num(props.settings.sectionGap, 0)
  return props.sections
    .filter((section) => !section.hidden)
    .map((section, i) => (
      <div key={section.id} style={i > 0 && gap ? { marginTop: gap } : undefined}>
        {renderSection(section, props)}
      </div>
    ))
}
