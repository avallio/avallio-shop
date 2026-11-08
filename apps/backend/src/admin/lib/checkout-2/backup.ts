// Backup local: exporta e importa tudo que o módulo guarda no backend.
// O formato é o mesmo do editor da porta 3100, então backups antigos continuam válidos.
import { BACKUP_KEYS, clearAllSettings, readAll, writeAll } from "./storage"

export { BACKUP_KEYS }

export const BACKUP_MAX_BYTES = 5 * 1024 * 1024
const MARKER = "checkout-editor-backup"

export interface BackupFile {
  app: typeof MARKER
  version: 1
  exportedAt: string
  data: Record<string, object>
}

export async function buildBackup(): Promise<BackupFile> {
  return {
    app: MARKER,
    version: 1,
    exportedAt: new Date().toISOString(),
    data: await readAll(),
  }
}

export type ParseResult =
  | { ok: true; data: Record<string, object>; ignored: string[] }
  | { ok: false; error: string }

/** Aceita só arquivos deste módulo. Chaves desconhecidas são ignoradas, nunca gravadas. */
export function parseBackup(text: string): ParseResult {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." }
  }
  const f = json as Partial<BackupFile> | null
  if (
    !f ||
    typeof f !== "object" ||
    f.app !== MARKER ||
    f.version !== 1 ||
    typeof f.data !== "object" ||
    f.data === null
  ) {
    return { ok: false, error: "Este arquivo não é um backup deste editor." }
  }
  const data: Record<string, object> = {}
  const ignored: string[] = []
  for (const [k, v] of Object.entries(f.data)) {
    if (
      (BACKUP_KEYS as readonly string[]).includes(k) &&
      v &&
      typeof v === "object" &&
      !Array.isArray(v)
    ) {
      data[k] = v as object
    } else {
      ignored.push(k)
    }
  }
  if (Object.keys(data).length === 0) {
    return {
      ok: false,
      error: "O backup não tem nenhuma configuração reconhecida.",
    }
  }
  return { ok: true, data, ignored }
}

export async function applyBackup(data: Record<string, object>) {
  await writeAll(data)
}

export async function clearAll() {
  await clearAllSettings()
}
