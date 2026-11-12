/**
 * Sanitiza e autocorrige códigos CSS inseridos pelo lojista.
 * - Remove tags <style> e </style> caso o usuário tenha colado com tags HTML.
 * - Converte comentários inválidos de barra única '/ Comentário /' para o padrão CSS '/* Comentário *\/'.
 * - Converte comentários de linha dupla '// Comentário' para '/* Comentário *\/'.
 * - Protege contra fechamento acidental de tags </style>.
 */
export function sanitizeAndFixCss(rawCss: string): string {
  if (!rawCss || typeof rawCss !== "string") {
    return ""
  }

  let css = rawCss.trim()

  // 1. Remove qualquer tag <style...> ou </style>
  css = css.replace(/<\/?style[^>]*>/gi, "")

  // 2. Converte comentários no formato '/ Texto /' em linhas isoladas para '/* Texto */'
  css = css.replace(
    /(?:^|\n)\s*\/\s*([^/\n*][^/\n]*?)\s*\/(?=\s*(?:\n|$))/g,
    "\n/* $1 */"
  )

  // 3. Converte comentários no formato '// Texto' para '/* Texto */'
  css = css.replace(
    /(?:^|\n)\s*\/\/\s*(.+?)(?=\s*(?:\n|$))/g,
    "\n/* $1 */"
  )

  // 4. Previne que qualquer string residual '</style' feche prematuramente uma tag <style> no HTML
  css = css.replace(/<\/style/gi, "<\\/style")

  return css.trim()
}

