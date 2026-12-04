// Camada de dados compartilhada pelas telas de configuração do checkout, guardada no backend da Avallio.
import Avallio from "@medusajs/js-sdk"
import { toast } from "@medusajs/ui"

declare const __BACKEND_URL__: string | undefined

const sdk = new Avallio({
  baseUrl: __BACKEND_URL__ || "/",
  auth: { type: "session" },
})

const SETTINGS_PATH = "/admin/checkout/settings"

// As mesmas áreas de CHECKOUT_SETTING_KEYS em src/api/admin/checkout/settings/validators.ts.
export const BACKUP_KEYS = [
  "checkout-header-settings:v1",
  "checkout-footer-settings:v1",
  "store-legal-info:v1",
  "checkout-summary-settings:v1",
  "checkout-appearance-settings:v1",
  "checkout-orderbump-style:v1",
  "checkout-rules-settings:v1",
  "checkout-fast-settings:v1",
  "checkout-redirect-settings:v1",
  "checkout-scripts-settings:v1",
  "checkout-testimonies:v1",
  "checkout-payments:v1",
  "checkout-1:v1",
  "checkout-1-proofs:v1",
] as const

type Settings = Record<string, object>

function readLocalData(): Settings {
  const local: Settings = {}
  for (const key of BACKUP_KEYS) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "null")
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        local[key] = parsed
      }
    } catch {}
  }
  return local
}

/**
 * Leva uma única vez o que este navegador guardava antes de o módulo ir para o backend.
 * O que já existe no backend ganha. Se falhar, os dados locais ficam para a próxima carga.
 */
async function migrateLocalData() {
  const local = readLocalData()
  if (!Object.keys(local).length) {
    return
  }
  try {
    const { settings } = await sdk.client.fetch<{ settings: Settings }>(
      SETTINGS_PATH
    )
    const missing = Object.fromEntries(
      Object.entries(local).filter(([key]) => !(key in settings))
    )
    if (Object.keys(missing).length) {
      await sdk.client.fetch(SETTINGS_PATH, {
        method: "POST",
        body: { settings: missing },
      })
    }
    for (const key of BACKUP_KEYS) {
      localStorage.removeItem(key)
    }
  } catch {
    toast.error("Não foi possível enviar as configurações deste navegador.")
  }
}

let migration: Promise<void> | undefined

async function request<T>(path: string, init?: Parameters<typeof sdk.client.fetch>[1]) {
  migration ??= migrateLocalData()
  await migration
  return sdk.client.fetch<T>(path, init)
}

export async function readAll() {
  const { settings } = await request<{ settings: Settings }>(SETTINGS_PATH)
  return settings
}

export async function writeAll(settings: Settings) {
  const res = await request<{ settings: Settings }>(SETTINGS_PATH, {
    method: "POST",
    body: { settings },
  })
  return res.settings
}

export async function clearAllSettings() {
  await request(SETTINGS_PATH, { method: "DELETE" })
}

/** Falha em vez de cair nos padrões: uma tela com padrões falsos poderia sobrescrever os dados reais. */
export async function readStore<T extends object>(
  key: string,
  defaults: T
): Promise<T> {
  try {
    const { value } = await request<{ value: Partial<T> | null }>(
      `${SETTINGS_PATH}/${encodeURIComponent(key)}`
    )
    return { ...defaults, ...value }
  } catch (e) {
    toast.error("Não foi possível carregar as configurações.")
    throw e
  }
}

export async function writeStore<T extends object>(
  key: string,
  value: T
): Promise<T> {
  const settings = await writeAll({ [key]: value })
  return settings[key] as T
}
