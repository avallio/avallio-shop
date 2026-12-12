// Cliente das rotas /admin/thema/*. Os dados vivem no backend da Avallio (módulo thema).
import Avallio from "@medusajs/js-sdk"
import type { ThemeContent } from "../../../lib/thema/types"

declare const __BACKEND_URL__: string | undefined
declare const __STOREFRONT_URL__: string | undefined

/** Endereço da vitrine (medusa-config: STOREFRONT_URL ou o primeiro de STORE_CORS). Vazio = sem prévia ao vivo. */
export const STOREFRONT_URL = (typeof __STOREFRONT_URL__ === "string" ? __STOREFRONT_URL__ : "").replace(/\/$/, "")

/** Token desta janela do editor, para o rascunho de pré-visualização. */
export const newPreviewToken = () => globalThis.crypto.randomUUID()

const sdk = new Avallio({
  baseUrl: __BACKEND_URL__ || "/",
  auth: { type: "session" },
})

export type ThemeMeta = {
  id: string
  name: string
  role: "main" | "unpublished"
  versionLabel: string | null
  source: "own" | "catalog"
  createdAt: string
  lastSavedAt: string
}

export type StoreAccess = {
  visibility: "public" | "private"
  launchedAt: string | null
  homeFromTheme: boolean
  themeLimit: number
  timeZone: string
}

export type PrivateView = {
  enabled: boolean
  passwordSet: boolean
  visitorMessage: string
  b2bOnly: boolean
}

export type CatalogItem = { id: string; name: string; author: string }

export type Overview = {
  store: StoreAccess
  privateSettings: PrivateView
  main: ThemeMeta | null
  drafts: ThemeMeta[]
  catalog: CatalogItem[]
  themeCount: number
}

export type SettingsInput = {
  homeFromTheme?: boolean
  visibility?: "public" | "private"
  private?: {
    enabled: boolean
    password?: string
    visitorMessage: string
    b2bOnly: boolean
  }
}

export type SettingsResult = { store: StoreAccess; privateSettings: PrivateView }

export type ThemaPage = {
  id: string
  title: string
  handle: string
  visibility: "visible" | "hidden"
  content: string
  meta_title: string
  meta_description: string
  publish_at: string | null
  template: "default"
  created_at: string
  updated_at: string
}

export type PageInput = {
  title: string
  handle: string
  visibility: "visible" | "hidden"
  content: string
  meta_title: string
  meta_description: string
  publish_at: string | null
  template: "default"
}

export type ThemaErrorCode =
  | "thema_conflict"
  | "thema_limit_reached"
  | "thema_not_found"
  | "thema_already_main"
  | "thema_cannot_delete_main"
  | "thema_invalid_content"
  | "thema_invalid_settings"
  | "thema_password_required"
  | "unknown"

export class ThemaError extends Error {
  constructor(
    public code: ThemaErrorCode,
    message: string,
    public status?: number
  ) {
    super(message)
    this.name = "ThemaError"
  }

  /** Erros de campo do modo privado: o servidor manda `thema_invalid_settings: {"password":"..."}`. */
  get fields(): Partial<Record<"password" | "visitorMessage", string>> {
    if (this.code !== "thema_invalid_settings") {
      return {}
    }
    try {
      return JSON.parse(this.message)
    } catch {
      return {}
    }
  }
}

const KNOWN: ThemaErrorCode[] = [
  "thema_limit_reached",
  "thema_not_found",
  "thema_already_main",
  "thema_cannot_delete_main",
  "thema_invalid_content",
  "thema_invalid_settings",
  "thema_password_required",
]

/** O Medusa troca a mensagem dos conflitos por um texto genérico, então o 409 vale como "outra janela gravou antes". */
function toThemaError(e: unknown): ThemaError {
  const status = (e as { status?: number })?.status
  const raw = e instanceof Error ? e.message : ""
  if (status === 409) {
    return new ThemaError("thema_conflict", "Este tema foi alterado em outra janela.", 409)
  }
  for (const code of KNOWN) {
    if (raw.startsWith(`${code}: `)) {
      return new ThemaError(code, raw.slice(code.length + 2), status)
    }
  }
  if (status === 404) {
    return new ThemaError("thema_not_found", "Este item não existe mais.", 404)
  }
  return new ThemaError("unknown", raw || "Algo deu errado. Tente de novo em instantes.", status)
}

async function call<T>(path: string, init?: Parameters<typeof sdk.client.fetch>[1]): Promise<T> {
  try {
    return await sdk.client.fetch<T>(path, init)
  } catch (e) {
    throw toThemaError(e)
  }
}

const BASE = "/admin/thema"

export const themaApi = {
  overview: () => call<Overview>(`${BASE}/themes`),
  createTheme: (input: { duplicateFrom?: string; catalogId?: string; import?: Record<string, unknown> }) =>
    call<{ theme: ThemeMeta }>(`${BASE}/themes`, { method: "POST", body: input }),
  deleteTheme: (id: string) =>
    call<{ deleted: boolean; theme: ThemeMeta }>(`${BASE}/themes/${id}`, { method: "DELETE" }),
  renameTheme: (id: string, name: string) =>
    call<{ theme: ThemeMeta }>(`${BASE}/themes/${id}/rename`, { method: "POST", body: { name } }),
  publishTheme: (id: string) =>
    call<{ theme: ThemeMeta }>(`${BASE}/themes/${id}/publish`, { method: "POST", body: {} }),
  getContent: (id: string) =>
    call<{ theme: ThemeMeta; content: ThemeContent; collections: { handle: string; title: string }[] }>(`${BASE}/themes/${id}/content`),
  getCatalogContent: (id: string) => call<{ content: ThemeContent }>(`${BASE}/catalog/${id}`),
  saveContent: (id: string, baseVersion: number, content: ThemeContent, force = false) =>
    call<{ version: number; savedAt: string; content: ThemeContent }>(
      `${BASE}/themes/${id}/content`,
      { method: "POST", body: { baseVersion, content, force } }
    ),
  /** Rascunho que a vitrine desenha dentro do editor. O token identifica esta janela do editor. */
  savePreview: (token: string, content: ThemeContent) =>
    call<{ token: string; savedAt: string }>(`${BASE}/preview`, { method: "POST", body: { token, content } }),
  getSettings: () => call<SettingsResult>(`${BASE}/settings`),
  saveSettings: (input: SettingsInput) =>
    call<SettingsResult>(`${BASE}/settings`, { method: "POST", body: input }),
  listPages: () => call<{ pages: ThemaPage[] }>(`${BASE}/pages`),
  createPage: (input: PageInput) =>
    call<{ page: ThemaPage }>(`${BASE}/pages`, { method: "POST", body: input }),
  deletePage: (id: string) => call<{ deleted: boolean; id: string }>(`${BASE}/pages/${id}`, { method: "DELETE" }),
}

/** Mensagem curta para mostrar num aviso. */
export function errorText(e: unknown, limit = 20): string {
  if (!(e instanceof ThemaError)) {
    return "Algo deu errado. Tente de novo em instantes."
  }
  switch (e.code) {
    case "thema_limit_reached":
      return `Você chegou ao limite de ${limit} temas. Exclua um rascunho para continuar.`
    case "thema_cannot_delete_main":
      return "O tema publicado não pode ser excluído. Publique outro tema antes."
    case "thema_already_main":
      return "Este tema já está publicado."
    case "thema_not_found":
      return "Este tema não existe mais. A lista foi atualizada."
    case "thema_password_required":
      return "Defina uma senha em Preferências antes de tornar a loja privada."
    case "thema_invalid_content":
      return `Não foi possível salvar: ${e.message}`
    default:
      return e.message || "Algo deu errado. Tente de novo em instantes."
  }
}
