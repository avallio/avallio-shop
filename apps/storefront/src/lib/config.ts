import { getLocaleHeader } from "@lib/util/get-locale-header"
import Medusa, { FetchArgs, FetchInput } from "@medusajs/js-sdk"

// Defaults to standard port for Medusa server
let MEDUSA_BACKEND_URL = "http://127.0.0.1:9000"

if (process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL) {
  MEDUSA_BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
}

export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})

const originalFetch = sdk.client.fetch.bind(sdk.client)

sdk.client.fetch = async <T>(
  input: FetchInput,
  init?: FetchArgs
): Promise<T> => {
  const headers = init?.headers ?? {}
  let localeHeader: Record<string, string | null> | undefined
  try {
    localeHeader = await getLocaleHeader()
    headers["x-medusa-locale"] ??= localeHeader["x-medusa-locale"]
  } catch {}

  const newHeaders = {
    ...localeHeader,
    ...headers,
  }

  // Abort request after 4s so SSR pages never hang or crash with 504/timeout when backend is cold
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 4000)

  init = {
    ...init,
    signal: init?.signal || controller.signal,
    headers: newHeaders,
  }

  try {
    const result = await originalFetch(input, init)
    clearTimeout(timeoutId)
    return result
  } catch (err: any) {
    clearTimeout(timeoutId)
    // Return empty fallback structure for common store queries if backend is offline/cold
    const url = typeof input === "string" ? input : ""
    if (url.includes("/store/regions")) {
      return {
        regions: [
          {
            id: "reg_br_default",
            name: "Brasil",
            currency_code: "brl",
            countries: [{ iso_2: "br", name: "Brazil" }],
          },
        ],
      } as unknown as T
    }
    if (url.includes("/store/collections")) {
      return { collections: [], count: 0 } as unknown as T
    }
    if (url.includes("/store/products")) {
      return { products: [], count: 0 } as unknown as T
    }
    throw err
  }
}
