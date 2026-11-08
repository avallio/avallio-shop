import { readStore, writeStore } from "./storage"

export interface ScriptsSettings {
  thankYouScript: string
  metaTags: string
}

export const SCRIPTS_DEFAULTS: ScriptsSettings = {
  thankYouScript: "",
  metaTags: "",
}

export const SCRIPT_MAX = 20000

const KEY = "checkout-scripts-settings:v1"

export const getScriptsSettings = async () => readStore(KEY, SCRIPTS_DEFAULTS)

/**
 * Só tags <meta> são aceitas no segundo campo. <meta http-equiv="refresh"> é recusada:
 * ela mandaria o cliente embora do checkout. Comentários HTML são ignorados.
 */
export function validateMetaTags(html: string): string | undefined {
  const text = html.replace(/<!--[\s\S]*?-->/g, "").trim()
  if (!text) {
    return undefined
  }
  if (!/^(\s*<meta\b[^<>]*>\s*)+$/i.test(text)) {
    return "Aqui só entram tags <meta>, uma ou mais, sem outro conteúdo."
  }
  if (/http-equiv\s*=\s*["']?\s*refresh/i.test(text)) {
    return 'A tag <meta http-equiv="refresh"> não é permitida.'
  }
  return undefined
}

export function validateScripts(s: ScriptsSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  if (s.thankYouScript.length > SCRIPT_MAX) {
    errors.thankYouScript = `No máximo ${SCRIPT_MAX} caracteres.`
  }
  if (s.metaTags.length > SCRIPT_MAX) {
    errors.metaTags = `No máximo ${SCRIPT_MAX} caracteres.`
  }
  const meta = validateMetaTags(s.metaTags)
  if (meta && !errors.metaTags) {
    errors.metaTags = meta
  }
  return errors
}

export async function saveScriptsSettings(s: ScriptsSettings) {
  const errors = validateScripts(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, s)
}
