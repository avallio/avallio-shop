import type { CSSProperties, ReactNode } from "react"
import { ArrowUturnLeft, ChatBubbleLeftRight, ShieldCheck, Star, TruckFast } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { listProducts } from "@lib/data/products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading } from "@modules/common/components/ui"
import ProductPreview from "@modules/products/components/product-preview"
import type { ThemaColorScheme, ThemaSection, ThemaValues } from "../types"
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

const HEIGHTS: Record<string, string> = { small: "min-h-[320px]", medium: "min-h-[520px]", large: "min-h-[70vh]" }

/** Classes fixas para o Tailwind encontrar: colunas pelo número de itens, até 4. */
const COLS: Record<number, string> = { 1: "", 2: "small:grid-cols-2", 3: "small:grid-cols-3", 4: "small:grid-cols-4" }
const cols = (count: number) => COLS[Math.min(4, Math.max(1, count))]

const findScheme = (schemes: ThemaColorScheme[], id: unknown) =>
  schemes.find((scheme) => scheme.id === id) ?? schemes[0]

const Media = ({ src, className }: { src: string; className: string }) => {
  if (src && !src.startsWith("ph:")) {
    return <img src={src} alt="" className={`object-cover ${className}`} />
  }
  return <div className={`${GRADIENTS[src] ?? GRADIENTS["ph:blue"]} ${className}`} />
}

const Title = ({ value }: { value: string }) =>
  value ? (
    <Heading level="h2" className="text-2xl leading-8 font-normal">
      {value}
    </Heading>
  ) : null

const Paragraphs = ({ value }: { value: string }) => (
  <>
    {value
      .split("\n")
      .filter(Boolean)
      .map((line, index) => (
        <p key={index} className="mt-3 leading-relaxed">
          {line}
        </p>
      ))}
  </>
)

const Button = ({
  label,
  link,
  scheme,
  settings,
}: {
  label: string
  link: string
  scheme?: ThemaColorScheme
  settings: ThemaValues
}) => {
  if (!label) {
    return null
  }
  const outline = settings.buttonStyle === "outline"
  const style: CSSProperties = {
    backgroundColor: outline ? "transparent" : scheme?.buttonBg,
    color: outline ? scheme?.buttonBg : scheme?.buttonText,
    border: `1px solid ${scheme?.buttonBg}`,
    borderRadius: num(settings.buttonRadius, 8),
    textTransform: settings.buttonUppercase ? "uppercase" : undefined,
  }
  return (
    <ThemaLink href={link || "/"} className="mt-6 inline-block px-6 py-3 text-sm" style={style}>
      {label}
    </ThemaLink>
  )
}

/** Moldura comum: cores do esquema, espaçamentos e largura da seção. */
const Wrap = ({
  settings,
  global,
  scheme,
  children,
}: {
  settings: ThemaValues
  global: ThemaValues
  scheme?: ThemaColorScheme
  children: ReactNode
}) => {
  const style: CSSProperties = {
    backgroundColor: scheme?.bg,
    color: scheme?.text,
    paddingTop: num(settings.paddingTop, 16),
    paddingBottom: num(settings.paddingBottom, 16),
  }
  const full = text(settings.width, "page") === "full"
  return (
    <section style={style}>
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
    <Wrap settings={s} global={props.settings} scheme={findScheme(props.colorSchemes, s.scheme)}>
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <Title value={text(s.heading)} />
        <LocalizedClientLink href={collection ? `/collections/${collection.handle}` : "/store"} className="text-sm underline">
          {props.copy.viewAll ?? "Ver tudo"}
        </LocalizedClientLink>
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
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
          <div className={`relative flex items-center overflow-hidden ${HEIGHTS[text(s.height)] ?? HEIGHTS.medium}`}>
            {isColor ? (
              <div className="absolute inset-0" style={{ backgroundColor: slideScheme?.bg }} />
            ) : (
              <>
                <Media src={text(st.image)} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-black/30" />
              </>
            )}
            <div
              className={`relative flex w-full flex-col gap-4 p-8 ${center ? "items-center text-center" : "items-start"}`}
              style={{ color: isColor ? slideScheme?.text : "#ffffff" }}
            >
              {text(st.eyebrow) ? <p className="text-xs uppercase tracking-[0.2em]">{text(st.eyebrow)}</p> : null}
              <Heading level="h1" className="text-4xl small:text-6xl font-semibold tracking-tight">
                {text(st.heading)}
              </Heading>
              <Paragraphs value={text(st.body)} />
              <Button label={text(st.buttonLabel)} link={text(st.buttonLink)} scheme={slideScheme} settings={global} />
            </div>
          </div>
        </Wrap>
      )
    }

    case "collection-list":
      return (
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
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
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
          <div className={`flex flex-col ${text(s.align) === "center" ? "items-center text-center" : "items-start"}`}>
            <Title value={text(s.heading)} />
            <Paragraphs value={text(s.body)} />
            <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} settings={global} />
          </div>
        </Wrap>
      )

    case "image-with-text": {
      const media = <Media src={text(s.image)} className="h-full min-h-[280px] w-full rounded-lg" />
      const body = (
        <div className="flex flex-col justify-center">
          <Title value={text(s.heading)} />
          <Paragraphs value={text(s.body)} />
          <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} settings={global} />
        </div>
      )
      return (
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
          <div className="grid items-center gap-8 small:grid-cols-2">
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
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className={`mt-6 grid gap-8 text-center ${cols(items.length)}`}>
            {items.map((item) => {
              const Icon = ICONS[text(item.settings.icon) as keyof typeof ICONS] ?? Star
              return (
                <li key={item.id} className="flex flex-col items-center">
                  <Icon aria-hidden />
                  <p className="mt-3 font-medium">{text(item.settings.title)}</p>
                  <Paragraphs value={text(item.settings.text)} />
                </li>
              )
            })}
          </ul>
        </Wrap>
      )

    case "multicolumn":
      return (
        <Wrap key={section.id} settings={s} global={global} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className={`mt-6 grid gap-6 ${cols(items.length)}`}>
            {items.map((item) => (
              <li key={item.id}>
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
      // newsletter (sem cadastro de e-mail no backend ainda) e os tipos de cabeçalho e rodapé, que a Nav e o Footer desenham.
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
