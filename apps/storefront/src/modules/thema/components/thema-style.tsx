import type { ThemaValues } from "../types"

// Só valores de opções fixas do esquema entram no CSS; nada digitado pelo lojista vai para cá.
const FONTS: Record<string, string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: "ui-monospace, Menlo, Consolas, monospace",
}

const num = (value: unknown, fallback: number) => (typeof value === "number" ? value : fallback)

/** Fontes, tamanho do texto e peso dos títulos do tema publicado, aplicados à vitrine inteira. */
export default function ThemaStyle({ settings }: { settings: ThemaValues }) {
  const body = FONTS[String(settings.bodyFont)] ?? FONTS.sans
  const heading = FONTS[String(settings.headingFont)] ?? FONTS.sans
  const weight = settings.headingWeight === "normal" ? 400 : 700
  const size = Math.min(20, Math.max(14, num(settings.baseSize, 16)))
  const css = `body{font-family:${body};font-size:${size}px}h1,h2,h3{font-family:${heading};font-weight:${weight}}`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
