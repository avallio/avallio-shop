import { HEX_ERROR, isHex } from "./colors"
import { readStore, writeStore } from "./storage"

export type LogoPosition = "left" | "center" | "right"

export interface HeaderSettings {
  headerColor: string
  elementsColor: string
  logoDataUrl: string | null
  useBrandLogo: boolean
  logoPosition: LogoPosition
  announcementHtml: string
  timerText: string
  timerMinutes: number
  barColor: string
  barTextColor: string
  timerColor: string
}

export const HEADER_DEFAULTS: HeaderSettings = {
  headerColor: "#FFFFFF",
  elementsColor: "#666666",
  logoDataUrl: null,
  useBrandLogo: false,
  logoPosition: "left",
  announcementHtml: "",
  timerText: "",
  timerMinutes: 0,
  barColor: "#000000",
  barTextColor: "#FFFFFF",
  timerColor: "#FFC926",
}

const COLOR_GROUPS = {
  header: ["headerColor", "elementsColor"],
  bar: ["barColor", "barTextColor", "timerColor"],
} as const

export const HEADER_LIMITS = {
  logoBytes: 500 * 1024,
  timerTextChars: 50,
  timerMinutesMax: 1440,
}

const KEY = "checkout-header-settings:v1"

export const getHeaderSettings = async () => readStore(KEY, HEADER_DEFAULTS)

export function validateHeader(s: HeaderSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const k of [...COLOR_GROUPS.header, ...COLOR_GROUPS.bar]) {
    if (!isHex(s[k])) {
      errors[k] = HEX_ERROR
    }
  }
  if (s.timerText.length > HEADER_LIMITS.timerTextChars) {
    errors.timerText = `No máximo ${HEADER_LIMITS.timerTextChars} caracteres.`
  }
  if (
    !Number.isInteger(s.timerMinutes) ||
    s.timerMinutes < 0 ||
    s.timerMinutes > HEADER_LIMITS.timerMinutesMax
  ) {
    errors.timerMinutes = `Informe de 0 a ${HEADER_LIMITS.timerMinutesMax} minutos.`
  }
  return errors
}

export async function saveHeaderSettings(s: HeaderSettings) {
  const errors = validateHeader(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, {
    ...s,
    announcementHtml: sanitizeAnnouncement(s.announcementHtml),
  })
}

export function resetHeaderColors(
  s: HeaderSettings,
  group: keyof typeof COLOR_GROUPS
): HeaderSettings {
  const next = { ...s }
  for (const k of COLOR_GROUPS[group]) {
    next[k] = HEADER_DEFAULTS[k]
  }
  return next
}

/** Só negrito, itálico e sublinhado sobrevivem. O resto vira texto puro. */
export function sanitizeAnnouncement(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html")
  const out = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtml(node.textContent ?? "")
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return ""
    }
    const el = node as HTMLElement
    const inner = Array.from(el.childNodes).map(out).join("")
    const tag = el.tagName.toLowerCase()
    if (tag === "script" || tag === "style") {
      return ""
    }
    if (tag === "b" || tag === "strong") {
      return `<b>${inner}</b>`
    }
    if (tag === "i" || tag === "em") {
      return `<i>${inner}</i>`
    }
    if (tag === "u") {
      return `<u>${inner}</u>`
    }
    if (tag === "br") {
      return "<br>"
    }
    if (tag === "div" || tag === "p") {
      return inner + "<br>"
    }
    return inner
  }
  return Array.from(doc.body.firstElementChild!.childNodes)
    .map(out)
    .join("")
    .replace(/(<br>)+$/, "")
}

export const htmlToText = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim()

function escapeHtml(t: string) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
