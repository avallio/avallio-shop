import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"
import {
  BACKEND_LOCALES,
  getDefaultLocale,
  getLocaleFromBackendCode,
  isLocale,
} from "@lib/i18n/config"

const BACKEND_URL = process.env.NEXT_PUBLIC_AVALLIO_BACKEND_URL
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_AVALLIO_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "br"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

async function getRegionMap(cacheId: string) {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (!BACKEND_URL) {
    return regionMap
  }

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 2500)

      const response = await fetch(`${BACKEND_URL}/store/regions`, {
        method: "GET",
        headers: {
          "x-publishable-api-key": PUBLISHABLE_API_KEY || "",
        },
        signal: controller.signal,
        next: {
          revalidate: 3600,
          tags: [`regions-${cacheId}`],
        },
        cache: "force-cache",
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const json = await response.json()
        const { regions } = json

        if (regions?.length) {
          regions.forEach((region: HttpTypes.StoreRegion) => {
            region.countries?.forEach((c) => {
              regionMapCache.regionMap.set(c.iso_2 ?? "", region)
            })
          })

          regionMapCache.regionMapUpdated = Date.now()
        }
      }
    } catch {
      // Graceful fallback: prevent 504 timeout when Avallio backend is cold or initializing
      console.warn("Middleware: backend unreachable or timed out, using fallback region")
    }
  }

  return regionMapCache.regionMap
}

async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  let countryCode

  const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

  if (urlCountryCode && regionMap.has(urlCountryCode)) {
    countryCode = urlCountryCode
  } else if (regionMap.has(DEFAULT_REGION)) {
    countryCode = DEFAULT_REGION
  } else if (regionMap.keys().next().value) {
    countryCode = regionMap.keys().next().value
  }

  return countryCode
}

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.includes(".")) {
    return NextResponse.next()
  }

  const cacheIdCookie = request.cookies.get("_avallio_cache_id")
  const cacheId = cacheIdCookie?.value || crypto.randomUUID()

  const regionMap = await getRegionMap(cacheId)
  const countryCode = await getCountryCode(request, regionMap)

  const country = countryCode || DEFAULT_REGION
  const [, firstPathSegment, secondPathSegment] = request.nextUrl.pathname
    .split("/")
    .map((segment) => segment.toLowerCase())
  const urlHasCountry = firstPathSegment === country.toLowerCase()
  const urlLocale = urlHasCountry && isLocale(secondPathSegment) ? secondPathSegment : null
  const locale =
    urlLocale ||
    getLocaleFromBackendCode(request.cookies.get("_avallio_locale")?.value) ||
    getDefaultLocale(country)

  if (urlLocale || request.nextUrl.pathname === "/") {
    const response = urlLocale
      ? NextResponse.next()
      : NextResponse.rewrite(new URL(`/${country}/${locale}`, request.url))

    if (request.cookies.get("_avallio_locale")?.value !== BACKEND_LOCALES[locale]) {
      response.cookies.set("_avallio_locale", BACKEND_LOCALES[locale], {
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "strict",
      })
    }
    if (!cacheIdCookie) {
      response.cookies.set("_avallio_cache_id", cacheId, {
        maxAge: 60 * 60 * 24,
      })
    }
    return response
  }

  const redirectPath = urlHasCountry
    ? request.nextUrl.pathname.slice(country.length + 1)
    : request.nextUrl.pathname
  const queryString = request.nextUrl.search || ""
  const redirectUrl = `${request.nextUrl.origin}/${country}/${locale}${redirectPath}${queryString}`

  return NextResponse.redirect(redirectUrl, 307)
}

export const config = {
  matcher: [
    "/((?!api|ucp|buy|_next/static|_next/image|favicon.ico|images|assets|png|svg|jpg|jpeg|gif|webp).*)",
  ],
}
