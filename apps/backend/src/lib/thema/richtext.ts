// Texto rico simples e seguro: **negrito**, *itálico*, [texto](endereço) e quebra de linha.
// Nada de HTML. A pré-visualização monta elementos React a partir destes tokens.
import { safeHref } from "./url";

export type Token =
  | { t: "text"; v: string }
  | { t: "b"; v: string }
  | { t: "i"; v: string }
  | { t: "a"; v: string; href: string }
  | { t: "br" };

const PATTERN = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^)\s]+\))/g;

export function parseRich(src: string): Token[] {
  const out: Token[] = [];
  const lines = src.split("\n");
  lines.forEach((line, li) => {
    if (li > 0) out.push({ t: "br" });
    let last = 0;
    for (const m of line.matchAll(PATTERN)) {
      const idx = m.index ?? 0;
      if (idx > last) out.push({ t: "text", v: line.slice(last, idx) });
      const raw = m[0];
      if (raw.startsWith("**")) out.push({ t: "b", v: raw.slice(2, -2) });
      else if (raw.startsWith("*")) out.push({ t: "i", v: raw.slice(1, -1) });
      else {
        const close = raw.indexOf("](");
        out.push({ t: "a", v: raw.slice(1, close), href: safeHref(raw.slice(close + 2, -1)) });
      }
      last = idx + raw.length;
    }
    if (last < line.length) out.push({ t: "text", v: line.slice(last) });
  });
  return out;
}

/** Texto puro, sem marcação. Serve para títulos na árvore. */
export function stripRich(src: string): string {
  return parseRich(src)
    .map((t) => (t.t === "br" ? " " : t.v))
    .join("")
    .trim();
}

/** Aplica negrito, itálico ou link à seleção de um texto. Devolve o novo texto e a nova seleção. */
export function wrapSelection(
  value: string,
  start: number,
  end: number,
  kind: "b" | "i" | "a",
): { value: string; start: number; end: number } {
  const sel = value.slice(start, end);
  if (kind === "b" || kind === "i") {
    const mark = kind === "b" ? "**" : "*";
    const inner = sel === "" ? "texto" : sel;
    const next = value.slice(0, start) + mark + inner + mark + value.slice(end);
    return { value: next, start: start + mark.length, end: start + mark.length + inner.length };
  }
  const label = sel === "" ? "texto do link" : sel;
  const url = "https://";
  const next = `${value.slice(0, start)}[${label}](${url})${value.slice(end)}`;
  const urlStart = start + label.length + 3;
  return { value: next, start: urlStart, end: urlStart + url.length };
}
