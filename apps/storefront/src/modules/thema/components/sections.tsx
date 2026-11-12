import type { CSSProperties, ReactNode } from "react"
import { cache } from "react"
import Image from "next/image"
import { ArrowUturnLeft, ChatBubbleLeftRight, ShieldCheck, Star, StarSolid, TruckFast } from "@medusajs/icons"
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

const ICONS = { truck: TruckFast, shield: ShieldCheck, headset: ChatBubbleLeftRight, return: ArrowUturnLeft, star: Star } as const

const HEIGHTS: Record<string, string> = { small: "min-h-[320px]", medium: "min-h-[520px]", large: "min-h-[75vh]" }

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
async function resolveImage(src: string, regionId: string): Promise<string | null> {
  if (src.startsWith("product:")) {
    const images = await productImages(regionId)
    return images[(Number(src.slice(8)) || 1) - 1] ?? images[0] ?? null
  }
  return src && !src.startsWith("ph:") ? src : null
}

async function Media({ src, regionId, className }: { src: string; regionId: string; className: string }) {
  const url = await resolveImage(src, regionId)
  if (url) {
    return <Image src={url} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className={`object-cover object-center ${className}`} />
  }
  return <div className={`absolute inset-0 ${GRADIENTS[src] ?? GRADIENTS["ph:blue"]} ${className}`} />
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
            <ProductPreview product={product} region={props.region} hidePrice={s.price === false} isFeatured />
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
              <Thumbnail thumbnail={thumbnails[i]} alt="" size="full" isFeatured />
              <p className="txt-compact-medium mt-4 group-hover:underline">{category.name}</p>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </Wrap>
  )
}

function Hero({ section, props }: { section: ThemaSection; props: Props }) {
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  const center = text(s.align, "center") === "center"
  const withImage = s.useImage === true
  return (
    <Wrap section={section} global={props.settings} scheme={scheme}>
      <div className={`relative flex items-center overflow-hidden ${HEIGHTS[text(s.height)] ?? HEIGHTS.medium}`}>
        {withImage ? (
          <>
            <Media src={text(s.image, "ph:dark")} regionId={props.region.id} className="" />
            <div className="absolute inset-0 bg-black/35" />
          </>
        ) : null}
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
      return (
        <Wrap key={section.id} section={section} global={global} scheme={scheme}>
          <div className={`relative flex items-center overflow-hidden ${HEIGHTS[text(s.height)] ?? HEIGHTS.medium}`}>
            {isColor ? (
              <div className="absolute inset-0" style={{ backgroundColor: slideScheme?.bg }} />
            ) : (
              <>
                <Media src={text(st.image)} regionId={props.region.id} className="" />
                <div className="absolute inset-0 bg-black/30" />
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
