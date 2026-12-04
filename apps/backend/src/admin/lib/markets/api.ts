import Avallio from "@medusajs/js-sdk"

declare const __BACKEND_URL__: string | undefined

const sdk = new Avallio({
  baseUrl: __BACKEND_URL__ || "/",
  auth: { type: "session" },
})

export type ArgentinaMarketStatus = {
  enabled: boolean
  region: { id: string; currency_code: string } | null
}

export const marketsApi = {
  getArgentina: () =>
    sdk.client.fetch<ArgentinaMarketStatus>("/admin/markets/argentina"),
  enableArgentina: () =>
    sdk.client.fetch<{ created: boolean }>("/admin/markets/argentina", {
      method: "POST",
    }),
}
