import type { CSSProperties, ReactNode } from "react"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading } from "@modules/common/components/ui"
import ProductRail from "@modules/home/components/featured-products/product-rail"
import type { ThemaColorScheme, ThemaSection, ThemaValues } from "../types"

type Props = {
  sections: ThemaSection[]
  colorSchemes: ThemaColorScheme[]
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

const Button = ({ label, link, scheme }: { label: string; link: string; scheme?: ThemaColorScheme }) =>
  label ? (
    <LocalizedClientLink
      href={link || "/"}
      className="mt-6 inline-block px-6 py-3 text-sm"
      style={{ backgroundColor: scheme?.buttonBg, color: scheme?.buttonText, borderRadius: 8 }}
    >
      {label}
    </LocalizedClientLink>
  ) : null

/** Moldura comum: cores do esquema, espaçamentos e largura da seção. */
const Wrap = ({
  settings,
  scheme,
  children,
}: {
  settings: ThemaValues
  scheme?: ThemaColorScheme
  children: ReactNode
}) => {
  const style: CSSProperties = {
    backgroundColor: scheme?.bg,
    color: scheme?.text,
    paddingTop: num(settings.paddingTop, 16),
    paddingBottom: num(settings.paddingBottom, 16),
  }
  const inner = text(settings.width, "page") === "full" ? "" : "mx-auto max-w-[1200px] px-4 small:px-8"
  return (
    <section style={style}>
      <div className={inner}>{children}</div>
    </section>
  )
}

function renderSection(section: ThemaSection, props: Props) {
  const s = section.settings
  const scheme = findScheme(props.colorSchemes, s.scheme)
  const items = visible(section.blocks)

  switch (section.type) {
    case "slideshow": {
      // Mostra o primeiro slide. O carrossel ainda não foi portado para a vitrine.
      const slide = items[0]
      if (!slide) return null
      const slideScheme = findScheme(props.colorSchemes, slide.settings.scheme)
      const isColor = text(slide.settings.mediaType) === "color"
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
          <div className="relative h-[60vh] min-h-[320px] overflow-hidden rounded-lg">
            {isColor ? (
              <div className="absolute inset-0" style={{ backgroundColor: slideScheme?.bg }} />
            ) : (
              <Media src={text(slide.settings.image)} className="absolute inset-0 h-full w-full" />
            )}
            <div className="absolute inset-0 flex flex-col justify-center gap-4 bg-black/30 p-8 text-white">
              <Title value={text(slide.settings.heading)} />
              <Paragraphs value={text(slide.settings.body)} />
              <Button label={text(slide.settings.buttonLabel)} link={text(slide.settings.buttonLink)} scheme={slideScheme} />
            </div>
          </div>
        </Wrap>
      )
    }

    case "collection-list":
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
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

    case "featured-collection": {
      const collection = props.collections.find((c) => c.handle === text(s.collection))
      if (!collection) return null
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
          <ProductRail collection={collection} region={props.region} />
        </Wrap>
      )
    }

    case "rich-text":
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
          <div className={`flex flex-col ${text(s.align) === "center" ? "items-center text-center" : "items-start"}`}>
            <Title value={text(s.heading)} />
            <Paragraphs value={text(s.body)} />
            <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} />
          </div>
        </Wrap>
      )

    case "image-with-text": {
      const media = <Media src={text(s.image)} className="h-full min-h-[280px] w-full rounded-lg" />
      const body = (
        <div className="flex flex-col justify-center">
          <Title value={text(s.heading)} />
          <Paragraphs value={text(s.body)} />
          <Button label={text(s.buttonLabel)} link={text(s.buttonLink)} scheme={scheme} />
        </div>
      )
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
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
        <Wrap key={section.id} settings={s} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className="mt-6 grid gap-6 small:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <p className="font-medium">{text(item.settings.title)}</p>
                <Paragraphs value={text(item.settings.text)} />
              </li>
            ))}
          </ul>
        </Wrap>
      )

    case "multicolumn":
      return (
        <Wrap key={section.id} settings={s} scheme={scheme}>
          <Title value={text(s.heading)} />
          <ul className="mt-6 grid gap-6 small:grid-cols-2">
            {items.map((item) => (
              <li key={item.id}>
                <p className="font-medium">{text(item.settings.title)}</p>
                <Paragraphs value={text(item.settings.text)} />
                {text(item.settings.link) ? (
                  <LocalizedClientLink href={text(item.settings.link)} className="mt-3 inline-block underline">
                    Ver mais
                  </LocalizedClientLink>
                ) : null}
              </li>
            ))}
          </ul>
        </Wrap>
      )

    default:
      // newsletter e tipos que só existem no cabeçalho ou rodapé ainda não são desenhados na vitrine.
      return null
  }
}

/** Desenha as seções de um modelo de página do tema publicado. */
export default function ThemaSections(props: Props) {
  return props.sections.filter((section) => !section.hidden).map((section) => renderSection(section, props))
}