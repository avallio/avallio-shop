import { randomBytes, scryptSync } from "node:crypto"
import { Context } from "@medusajs/framework/types"
import {
  InjectManager,
  InjectTransactionManager,
  MedusaContext,
  MedusaError,
  MedusaService,
} from "@medusajs/framework/utils"
import { readPackage } from "../../lib/thema/package"
import { buildAvallioContent, cloneContent } from "../../lib/thema/seed"
import type { ThemeContent } from "../../lib/thema/types"
import { validateContent } from "../../lib/thema/validate"
import ThemaPage from "./models/thema-page"
import ThemaSetting from "./models/thema-setting"
import ThemaTheme from "./models/thema-theme"

export const STORE_KEY = "thema-store:v1"
export const PRIVATE_KEY = "thema-private:v1"

const THEME_LIMIT = 20
const PREVIEW_PREFIX = "thema-preview:"
const PREVIEW_TTL_MS = 24 * 60 * 60 * 1000
export const PREVIEW_TOKEN_RE = /^[A-Za-z0-9-]{16,64}$/
const PASSWORD_MIN = 5
const MESSAGE_MAX = 500
const TIME_ZONE = "America/Sao_Paulo"

/** Catálogo próprio de exemplo. Não copia nenhum tema de terceiros. */
export const CATALOG = [
  { id: "avallio", name: "Avallio", author: "Avallio" },
]
const CATALOG_CONTENT: Record<string, () => ThemeContent> = { avallio: buildAvallioContent }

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
  /** Quando ligado, a home da vitrine desenha o tema publicado. */
  homeFromTheme: boolean
  themeLimit: number
  timeZone: string
}

/** Nunca inclui a senha nem o hash, só se ela existe. */
export type PrivateView = {
  enabled: boolean
  passwordSet: boolean
  visitorMessage: string
  b2bOnly: boolean
}

export type SettingsInput = {
  homeFromTheme?: boolean
  visibility?: "public" | "private"
  private?: {
    enabled: boolean
    /** vazio ou ausente = manter a senha atual */
    password?: string
    visitorMessage: string
    b2bOnly: boolean
  }
}

type StoreValue = { visibility: "public" | "private"; launchedAt: string | null; homeFromTheme?: boolean }
type PrivateValue = { passwordHash: string | null; visitorMessage: string; b2bOnly: boolean }
type SettingsSnapshot = { store: StoreValue | null; private: PrivateValue | null }

type ThemeRow = {
  id: string
  name: string
  role: "main" | "unpublished"
  version_label: string | null
  source: "own" | "catalog"
  saved_at: Date | string
  content_version: number
  content: unknown
  created_at: Date | string
}

const iso = (d: Date | string) => new Date(d).toISOString()

const toMeta = (r: ThemeRow): ThemeMeta => ({
  id: r.id,
  name: r.name,
  role: r.role,
  versionLabel: r.version_label,
  source: r.source,
  createdAt: iso(r.created_at),
  lastSavedAt: iso(r.saved_at),
})

const fail = (type: string, code: string, message: string): never => {
  throw new MedusaError(type, `${code}: ${message}`, code)
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex")
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`
}

class ThemaModuleService extends MedusaService({
  ThemaTheme,
  ThemaSetting,
  ThemaPage,
}) {
  // ---- temas ----

  /** Primeiro acesso: cria o tema padrão (Avallio), já publicado e ligado na loja. Duas chamadas ao mesmo tempo não criam dois. */
  @InjectTransactionManager()
  protected async ensureSeed(@MedusaContext() sharedContext: Context = {}) {
    const [, count] = await this.listAndCountThemaThemes({}, { take: 1 }, sharedContext)
    if (count > 0) {
      return
    }
    try {
      await this.createThemaThemes(
        [
          {
            name: "Avallio",
            role: "main",
            version_label: "v1",
            source: "catalog",
            saved_at: new Date(),
            content_version: 1,
            content: buildAvallioContent() as unknown as Record<string, unknown>,
          },
        ],
        sharedContext
      )
    } catch (e) {
      const [, after] = await this.listAndCountThemaThemes({}, { take: 1 }, sharedContext)
      if (after === 0) {
        throw e
      }
    }
  }

  @InjectManager()
  async getOverview(@MedusaContext() sharedContext: Context = {}) {
    await this.ensureSeed(sharedContext)
    const rows = (await this.listThemaThemes({}, { take: null }, sharedContext)) as unknown as ThemeRow[]
    const metas = rows.map(toMeta)
    return {
      store: await this.readStore(sharedContext),
      privateSettings: await this.readPrivate(sharedContext),
      main: metas.find((t) => t.role === "main") ?? null,
      drafts: metas
        .filter((t) => t.role !== "main")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      catalog: CATALOG,
      themeCount: metas.length,
    }
  }

  @InjectManager()
  async getThemeContent(id: string, @MedusaContext() sharedContext: Context = {}) {
    await this.ensureSeed(sharedContext)
    const row = await this.findTheme(id, sharedContext)
    return {
      theme: toMeta(row),
      content: { ...(row.content as ThemeContent), version: row.content_version },
    }
  }

  /** Conteúdo de um tema do catálogo, para a miniatura no painel. Não grava nada. */
  async getCatalogContent(id: string) {
    const build = CATALOG_CONTENT[id]
    if (!build) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Tema do catálogo não encontrado: ${id}`)
    }
    return { content: build() }
  }

  /** Tema publicado na vitrine. Leitura pública: não expõe configurações da loja nem senha. */
  @InjectManager()
  async getPublishedTheme(@MedusaContext() sharedContext: Context = {}) {
    await this.ensureSeed(sharedContext)
    const [row] = (await this.listThemaThemes({ role: "main" }, { take: 1 }, sharedContext)) as unknown as ThemeRow[]
    if (!row) {
      return null
    }
    const store = await this.readStore(sharedContext)
    return {
      theme: toMeta(row),
      content: { ...(row.content as ThemeContent), version: row.content_version },
      homeFromTheme: store.homeFromTheme,
    }
  }

  @InjectTransactionManager()
  protected async findTheme(id: string, @MedusaContext() sharedContext: Context = {}): Promise<ThemeRow> {
    const [row] = (await this.listThemaThemes({ id }, { take: 1 }, sharedContext)) as unknown as ThemeRow[]
    if (!row) {
      fail(MedusaError.Types.NOT_FOUND, "thema_not_found", "Este tema não existe mais.")
    }
    return row
  }

  /** Cria um tema a partir de uma cópia, do catálogo ou de um pacote importado. Respeita o limite de temas. */
  @InjectManager()
  async createTheme(
    input: { duplicateFrom?: string; catalogId?: string; import?: Record<string, unknown> },
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.createTheme_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async createTheme_(
    input: { duplicateFrom?: string; catalogId?: string; import?: Record<string, unknown> },
    @MedusaContext() sharedContext: Context = {}
  ) {
    await this.ensureSeed(sharedContext)
    const [, count] = await this.listAndCountThemaThemes({}, { take: 1 }, sharedContext)
    if (count >= THEME_LIMIT) {
      fail(MedusaError.Types.NOT_ALLOWED, "thema_limit_reached", `Limite de ${THEME_LIMIT} temas atingido.`)
    }

    let data: Record<string, unknown>
    if (input.import) {
      // Importado entra sempre como rascunho e só se o conteúdo passar na mesma validação do editor.
      const pkg = readPackage(input.import)
      if (!pkg.ok) {
        fail(MedusaError.Types.INVALID_DATA, "thema_invalid_content", (pkg as { error: string }).error)
      }
      const { name, versionLabel, content } = pkg as Extract<ReturnType<typeof readPackage>, { ok: true }>
      const checked = validateContent(content)
      if (!checked.ok) {
        fail(MedusaError.Types.INVALID_DATA, "thema_invalid_content", checked.errors.slice(0, 5).join(" | "))
      }
      data = {
        name,
        version_label: versionLabel,
        source: "own",
        content: (checked as { ok: true; content: ThemeContent }).content,
      }
    } else if (input.duplicateFrom) {
      const source = await this.findTheme(input.duplicateFrom, sharedContext)
      data = {
        name: `Cópia de ${source.name}`,
        version_label: source.version_label,
        source: "own",
        content: { ...cloneContent(source.content as ThemeContent), version: 1 },
      }
    } else {
      const item = CATALOG.find((c) => c.id === input.catalogId)
      if (!item) {
        fail(MedusaError.Types.NOT_FOUND, "thema_not_found", "Este tema do catálogo não existe.")
      }
      data = { name: item!.name, version_label: "v1", source: "catalog", content: CATALOG_CONTENT[item!.id]() }
    }
    const [created] = (await this.createThemaThemes(
      [{ ...data, role: "unpublished", saved_at: new Date(), content_version: 1 } as never],
      sharedContext
    )) as unknown as ThemeRow[]
    // Relê a linha: o retorno de create não traz as datas no mesmo formato da listagem.
    return toMeta(await this.findTheme(created.id, sharedContext))
  }

  /** Troca o tema publicado: o atual vira rascunho e o escolhido assume o lugar, na mesma transação. */
  @InjectManager()
  async publishTheme(id: string, @MedusaContext() sharedContext: Context = {}) {
    return await this.publishTheme_(id, sharedContext)
  }

  @InjectTransactionManager()
  protected async publishTheme_(id: string, @MedusaContext() sharedContext: Context = {}) {
    const target = await this.findTheme(id, sharedContext)
    if (target.role === "main") {
      fail(MedusaError.Types.NOT_ALLOWED, "thema_already_main", "Este tema já está publicado.")
    }
    const [current] = (await this.listThemaThemes({ role: "main" }, { take: 1 }, sharedContext)) as unknown as ThemeRow[]
    // Duas instruções, nesta ordem: o índice único não aceita dois publicados nem por um instante.
    if (current) {
      await this.updateThemaThemes([{ id: current.id, role: "unpublished" }], sharedContext)
    }
    await this.updateThemaThemes([{ id, role: "main" }], sharedContext)
    return { theme: toMeta(await this.findTheme(id, sharedContext)), previousMainId: current?.id ?? null }
  }

  /** Exclusão que pode ser desfeita (soft delete). O tema publicado não sai. */
  @InjectManager()
  async removeTheme(id: string, @MedusaContext() sharedContext: Context = {}) {
    return await this.removeTheme_(id, sharedContext)
  }

  @InjectTransactionManager()
  protected async removeTheme_(id: string, @MedusaContext() sharedContext: Context = {}) {
    const row = await this.findTheme(id, sharedContext)
    if (row.role === "main") {
      fail(MedusaError.Types.NOT_ALLOWED, "thema_cannot_delete_main", "O tema publicado não pode ser excluído. Publique outro tema antes.")
    }
    await this.softDeleteThemaThemes([id], {}, sharedContext)
    return toMeta(row)
  }

  /** Troca só o nome do tema. Não muda o conteúdo, a versão nem a data de gravação. */
  @InjectManager()
  async renameTheme(input: { id: string; name: string }, @MedusaContext() sharedContext: Context = {}) {
    return await this.renameTheme_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async renameTheme_(input: { id: string; name: string }, @MedusaContext() sharedContext: Context = {}) {
    const row = await this.findTheme(input.id, sharedContext)
    await this.updateThemaThemes([{ id: row.id, name: input.name }], sharedContext)
    return { theme: toMeta(await this.findTheme(input.id, sharedContext)), previousName: row.name }
  }

  /**
   * Grava o conteúdo. Valida tudo no servidor e recusa se `baseVersion` não for a gravada (outra janela gravou antes),
   * a menos que `force`. Devolve também o que havia antes, para o workflow poder desfazer.
   */
  @InjectManager()
  async saveContent(
    input: { id: string; baseVersion: number; content: unknown; force: boolean },
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.saveContent_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async saveContent_(
    input: { id: string; baseVersion: number; content: unknown; force: boolean },
    @MedusaContext() sharedContext: Context = {}
  ) {
    const row = await this.findTheme(input.id, sharedContext)
    const checked = validateContent(input.content)
    if (!checked.ok) {
      fail(MedusaError.Types.INVALID_DATA, "thema_invalid_content", checked.errors.slice(0, 5).join(" | "))
    }
    if (!input.force && input.baseVersion !== row.content_version) {
      fail(MedusaError.Types.CONFLICT, "thema_conflict", "O tema foi alterado em outra janela.")
    }
    const version = row.content_version + 1
    const savedAt = new Date()
    const content = { ...(checked as { ok: true; content: ThemeContent }).content, version }
    await this.updateThemaThemes(
      [{ id: row.id, content: content as unknown as Record<string, unknown>, content_version: version, saved_at: savedAt }],
      sharedContext
    )
    return {
      version,
      savedAt: savedAt.toISOString(),
      content,
      previous: { id: row.id, content: row.content, content_version: row.content_version, saved_at: iso(row.saved_at) },
    }
  }

  @InjectManager()
  async restoreContent(
    previous: { id: string; content: unknown; content_version: number; saved_at: string },
    @MedusaContext() sharedContext: Context = {}
  ) {
    await this.updateThemaThemes(
      [
        {
          id: previous.id,
          content: previous.content as Record<string, unknown>,
          content_version: previous.content_version,
          saved_at: new Date(previous.saved_at),
        },
      ],
      sharedContext
    )
  }

  // ---- rascunho de pré-visualização ----
  // O editor grava aqui o que está na tela (salvo ou não) e a vitrine desenha esse rascunho dentro do editor.
  // Uma linha por janela do editor (token aleatório gerado no painel), apagada depois de PREVIEW_TTL_MS.

  @InjectManager()
  async savePreview(input: { token: string; content: unknown }, @MedusaContext() sharedContext: Context = {}) {
    return await this.savePreview_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async savePreview_(input: { token: string; content: unknown }, @MedusaContext() sharedContext: Context = {}) {
    const checked = validateContent(input.content)
    if (!checked.ok) {
      fail(MedusaError.Types.INVALID_DATA, "thema_invalid_content", checked.errors.slice(0, 5).join(" | "))
    }
    const now = Date.now()
    const rows = await this.listThemaSettings({ key: { $like: `${PREVIEW_PREFIX}%` } }, { take: null }, sharedContext)
    const stale = rows.filter((r) => now - Number((r.value as { savedAt?: number })?.savedAt ?? 0) > PREVIEW_TTL_MS).map((r) => r.id)
    if (stale.length) {
      await this.deleteThemaSettings(stale, sharedContext)
    }
    await this.writeSetting(
      `${PREVIEW_PREFIX}${input.token}`,
      { content: (checked as { ok: true; content: ThemeContent }).content, savedAt: now },
      sharedContext
    )
    return { token: input.token, savedAt: new Date(now).toISOString() }
  }

  /** Rascunho de pré-visualização para a vitrine. Só o conteúdo do tema; nada da loja. */
  @InjectManager()
  async getPreview(token: string, @MedusaContext() sharedContext: Context = {}) {
    if (!PREVIEW_TOKEN_RE.test(token)) {
      return null
    }
    const value = await this.readSetting<{ content: ThemeContent; savedAt: number }>(`${PREVIEW_PREFIX}${token}`, sharedContext)
    if (!value || Date.now() - value.savedAt > PREVIEW_TTL_MS) {
      return null
    }
    return { content: value.content, savedAt: new Date(value.savedAt).toISOString() }
  }

  // ---- acesso à loja e modo privado ----

  @InjectTransactionManager()
  protected async readSetting<T>(key: string, @MedusaContext() sharedContext: Context = {}): Promise<T | null> {
    const [row] = await this.listThemaSettings({ key }, { take: 1 }, sharedContext)
    return (row?.value as T | undefined) ?? null
  }

  @InjectTransactionManager()
  protected async readStore(@MedusaContext() sharedContext: Context = {}): Promise<StoreAccess> {
    // Loja nova: privada e nunca lançada. O primeiro "Lançar loja" é quando ela fica pública.
    // O tema publicado vale na loja por padrão; só sai se o lojista desligar em Preferências.
    const value = (await this.readSetting<StoreValue>(STORE_KEY, sharedContext)) ?? { visibility: "private", launchedAt: null }
    return { ...value, homeFromTheme: value.homeFromTheme !== false, themeLimit: THEME_LIMIT, timeZone: TIME_ZONE }
  }

  @InjectTransactionManager()
  protected async readPrivate(@MedusaContext() sharedContext: Context = {}): Promise<PrivateView> {
    const store = await this.readSetting<StoreValue>(STORE_KEY, sharedContext)
    const value = (await this.readSetting<PrivateValue>(PRIVATE_KEY, sharedContext)) ?? {
      passwordHash: null,
      visitorMessage: "",
      b2bOnly: false,
    }
    return {
      enabled: (store?.visibility ?? "private") === "private",
      passwordSet: value.passwordHash !== null,
      visitorMessage: value.visitorMessage,
      b2bOnly: value.b2bOnly,
    }
  }

  @InjectManager()
  async getSettings(@MedusaContext() sharedContext: Context = {}) {
    return {
      store: await this.readStore(sharedContext),
      privateSettings: await this.readPrivate(sharedContext),
    }
  }

  /** Grava visibilidade e modo privado juntos. A senha só existe como hash e nunca volta para o navegador. */
  @InjectManager()
  async saveSettings(input: SettingsInput, @MedusaContext() sharedContext: Context = {}) {
    return await this.saveSettings_(input, sharedContext)
  }

  @InjectTransactionManager()
  protected async saveSettings_(input: SettingsInput, @MedusaContext() sharedContext: Context = {}) {
    const prevStore = await this.readSetting<StoreValue>(STORE_KEY, sharedContext)
    const prevPrivate = await this.readSetting<PrivateValue>(PRIVATE_KEY, sharedContext)
    const store: StoreValue = prevStore ?? { visibility: "private", launchedAt: null }
    const priv: PrivateValue = prevPrivate ?? { passwordHash: null, visitorMessage: "", b2bOnly: false }

    const setVisibility = (v: "public" | "private") => {
      store.visibility = v
      if (v === "public" && !store.launchedAt) {
        store.launchedAt = new Date().toISOString()
      }
    }

    if (input.private) {
      const p = input.private
      const password = p.password?.trim() ?? ""
      const errors: Record<string, string> = {}
      if (password && password.length < PASSWORD_MIN) {
        errors.password = `A senha precisa ter ao menos ${PASSWORD_MIN} caracteres.`
      }
      if (p.enabled && !password && !priv.passwordHash) {
        errors.password = "Defina uma senha para ativar o modo privado."
      }
      if (p.visitorMessage.length > MESSAGE_MAX) {
        errors.visitorMessage = `Use no máximo ${MESSAGE_MAX} caracteres.`
      }
      if (Object.keys(errors).length) {
        fail(MedusaError.Types.INVALID_DATA, "thema_invalid_settings", JSON.stringify(errors))
      }
      if (password) {
        priv.passwordHash = hashPassword(password)
      }
      priv.visitorMessage = p.visitorMessage
      priv.b2bOnly = p.b2bOnly
      setVisibility(p.enabled ? "private" : "public")
    } else if (input.visibility) {
      if (input.visibility === "private" && !priv.passwordHash) {
        fail(MedusaError.Types.NOT_ALLOWED, "thema_password_required", "Defina uma senha antes de tornar a loja privada.")
      }
      setVisibility(input.visibility)
    }

    if (input.homeFromTheme !== undefined) {
      store.homeFromTheme = input.homeFromTheme
    }
    await this.writeSetting(STORE_KEY, store, sharedContext)
    await this.writeSetting(PRIVATE_KEY, priv, sharedContext)
    const previous: SettingsSnapshot = { store: prevStore, private: prevPrivate }
    return {
      store: { ...store, themeLimit: THEME_LIMIT, timeZone: TIME_ZONE } as StoreAccess,
      privateSettings: {
        enabled: store.visibility === "private",
        passwordSet: priv.passwordHash !== null,
        visitorMessage: priv.visitorMessage,
        b2bOnly: priv.b2bOnly,
      } as PrivateView,
      previous,
    }
  }

  @InjectTransactionManager()
  protected async writeSetting(key: string, value: object, @MedusaContext() sharedContext: Context = {}) {
    const [row] = await this.listThemaSettings({ key }, { take: 1 }, sharedContext)
    if (row) {
      await this.updateThemaSettings([{ id: row.id, value: value as Record<string, unknown> }], sharedContext)
    } else {
      await this.createThemaSettings([{ key, value: value as Record<string, unknown> }], sharedContext)
    }
  }

  @InjectManager()
  async restoreSettings(previous: SettingsSnapshot, @MedusaContext() sharedContext: Context = {}) {
    for (const [key, value] of [
      [STORE_KEY, previous.store],
      [PRIVATE_KEY, previous.private],
    ] as const) {
      if (value) {
        await this.writeSetting(key, value, sharedContext)
      } else {
        const [row] = await this.listThemaSettings({ key }, { take: 1 }, sharedContext)
        if (row) {
          await this.deleteThemaSettings([row.id], sharedContext)
        }
      }
    }
  }
}

export default ThemaModuleService
