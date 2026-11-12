// Limpeza do HTML da seção "HTML personalizado". Quem escreve é o lojista, mas quem vê é o cliente:
// scripts, iframes, eventos e endereços javascript: saem antes de chegar à página.
// Código puro, sem dependências: a vitrine tem uma cópia igual em apps/storefront/src/modules/thema/sanitize-html.ts.

const BLOCKED_TAGS = ["script", "style", "iframe", "object", "embed", "link", "meta", "base", "form", "svg", "math"];

export function sanitizeHtml(src: string): string {
  let out = src;
  for (const tag of BLOCKED_TAGS) {
    // Tag com conteúdo e tag solta (auto-fechada ou sem fechamento).
    out = out.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}\\s*>`, "gi"), "");
    out = out.replace(new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi"), "");
  }
  // Comentários HTML (podem esconder tags) e atributos de evento (onclick, onload...).
  out = out.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  // href/src/action/formaction com javascript:, vbscript: ou data: (exceto imagens data:image).
  out = out.replace(/\s+(href|src|action|formaction|xlink:href)\s*=\s*("|')?\s*(javascript|vbscript|data(?!:image\/))\s*:[^"'\s>]*("|')?/gi, "");
  // Atributos style com url(javascript:) ou expression().
  out = out.replace(/\s+style\s*=\s*("[^"]*(javascript:|expression\()[^"]*"|'[^']*(javascript:|expression\()[^']*')/gi, "");
  return out;
}
