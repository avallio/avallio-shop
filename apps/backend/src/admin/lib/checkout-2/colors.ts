export const HEX_ERROR = "Use o formato #RRGGBB."

export const isHex = (v: string) => /^#[0-9A-Fa-f]{6}$/.test(v)

export const safeColor = (color: string, fallback: string) =>
  isHex(color) ? color : fallback

/** Razão de contraste WCAG entre duas cores hex. */
export function contrast(a: string, b: string): number {
  const lum = (h: string) => {
    const [r, g, b2] = [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
