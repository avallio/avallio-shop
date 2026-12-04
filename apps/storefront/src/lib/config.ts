import { getLocaleHeader } from "@lib/util/get-locale-header"
import Medusa, { FetchArgs, FetchInput } from "@medusajs/js-sdk"

// Defaults to standard port for Avallio server
let AVALLIO_BACKEND_URL = "http://127.0.0.1:9000"

if (process.env.NEXT_PUBLIC_AVALLIO_BACKEND_URL) {
  AVALLIO_BACKEND_URL = process.env.NEXT_PUBLIC_AVALLIO_BACKEND_URL
}

export const sdk = new Medusa({
  baseUrl: AVALLIO_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_AVALLIO_PUBLISHABLE_KEY,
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
    return result as T
  } catch (err: unknown) {
    clearTimeout(timeoutId)
    // Return empty fallback structure for common store queries if backend is offline/cold
    const url = typeof input === "string" ? input : ""
    if (url.includes("/store/regions")) {
      const defaultRegion = {
        id: "reg_br_default",
        name: "Brasil",
        currency_code: "brl",
        countries: [{ iso_2: "br", name: "Brazil" }],
      }
      return {
        region: defaultRegion,
        regions: [defaultRegion],
      } as unknown as T
    }
    if (url.includes("/store/collections")) {
      return { collection: null, collections: [], count: 0 } as unknown as T
    }
    if (url.includes("/store/product-categories")) {
      return { product_categories: [], count: 0 } as unknown as T
    }
    if (url.includes("/store/products")) {
      return { product: null, products: [], count: 0 } as unknown as T
    }
    if (url.includes("/store/shipping-options")) {
      return { shipping_options: [] } as unknown as T
    }
    if (url.includes("/store/payment-providers")) {
      return { payment_providers: [] } as unknown as T
    }
    if (url.includes("/store/locales")) {
      return { locales: [] } as unknown as T
    }
    if (url.includes("/store/thema")) {
      return { published: null } as unknown as T
    }
    if (url.includes("/store/checkout-settings")) {
      return { settings: {} } as unknown as T
    }
    throw err
  }
}
