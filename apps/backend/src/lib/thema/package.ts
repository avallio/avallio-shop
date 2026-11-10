// Pacote de tema: o arquivo theme.json que vai dentro do zip. Só dados, nunca código.
// O conteúdo é conferido de novo no servidor por validateContent antes de gravar.
import type { ThemeContent } from "./types";

export const PACKAGE_FORMAT = "avallio-thema";
/** Sobe quando o formato do pacote mudar de um jeito que pacotes antigos precisem de migração. */
export const PACKAGE_VERSION = 1;
export const PACKAGE_FILE = "theme.json";
export const NAME_MAX = 60;

export interface ThemePackage {
  format: typeof PACKAGE_FORMAT;
  formatVersion: number;
  name: string;
  versionLabel: string | null;
  content: ThemeContent;
}

export type ReadResult =
  | { ok: true; name: string; versionLabel: string | null; content: Record<string, unknown> }
  | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function buildPackage(name: string, versionLabel: string | null, content: ThemeContent): ThemePackage {
  return { format: PACKAGE_FORMAT, formatVersion: PACKAGE_VERSION, name, versionLabel, content: { ...content, version: 1 } };
}

/** Lê o theme.json já convertido de JSON. Confere o envelope; o conteúdo fica para validateContent. */
export function readPackage(raw: unknown): ReadResult {
  if (!isObj(raw) || raw.format !== PACKAGE_FORMAT) {
    return { ok: false, error: "Este arquivo não é um tema da Avallio (theme.json sem o formato avallio-thema)." };
  }
  const v = raw.formatVersion;
  if (!Number.isInteger(v) || (v as number) < 1) {
    return { ok: false, error: "A versão do formato do tema é inválida." };
  }
  if ((v as number) > PACKAGE_VERSION) {
    return { ok: false, error: `Este tema usa o formato ${v}, mais novo que o desta loja (${PACKAGE_VERSION}). Atualize a loja antes de importar.` };
  }
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name || name.length > NAME_MAX) {
    return { ok: false, error: `O nome do tema precisa ter de 1 a ${NAME_MAX} caracteres.` };
  }
  const label = raw.versionLabel;
  if (label !== undefined && label !== null && (typeof label !== "string" || label.length > 20)) {
    return { ok: false, error: "O rótulo de versão do tema precisa ter até 20 caracteres." };
  }
  if (!isObj(raw.content)) {
    return { ok: false, error: "O tema não tem conteúdo." };
  }
  return { ok: true, name, versionLabel: typeof label === "string" && label ? label : null, content: { ...raw.content, version: 1 } };
}
