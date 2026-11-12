// Cópia de apps/backend/src/lib/thema/html.ts (a vitrine não importa código do backend). Mantenha os dois iguais.
// Limpa o HTML da seção "HTML personalizado": scripts, iframes, eventos e endereços javascript: saem antes da página.

const BLOCKED_TAGS = ["script", "style", "iframe", "object", "embed", "link", "meta", "base", "form", "svg", "math"]

export function sanitizeHtml(src: string): string {
  let out = src
  for (const tag of BLOCKED_TAGS) {
    out = out.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi"), "")
    out = out.replace(new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi"), "")
  }
  out = out.replace(/<!--[\s\S]*?-->/g, "")
  out = out.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
  out = out.replace(/\s+(href|src|action|formaction|xlink:href)\s*=\s*("|')?\s*(javascript|vbscript|data(?!:image\/))\s*:[^"'\s>]*("|')?/gi, "")
  out = out.replace(/\s+style\s*=\s*("[^"]*(javascript:|expression\()[^"]*"|'[^']*(javascript:|expression\()[^']*')/gi, "")
  return out
}
