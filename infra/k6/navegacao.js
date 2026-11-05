import http from "k6/http"
import { check, sleep } from "k6"

const API_URL = __ENV.API_URL
const headers = { "x-publishable-api-key": __ENV.PUBLISHABLE_KEY }

export const options = {
  vus: Number(__ENV.VUS || 10),
  duration: __ENV.DURATION || "1m",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<800"],
  },
}

export default function () {
  const regions = http.get(`${API_URL}/store/regions`, { headers })
  check(regions, { "regioes 200": (r) => r.status === 200 })
  const regionId = regions.json("regions.0.id")

  const products = http.get(
    `${API_URL}/store/products?limit=12&region_id=${regionId}&fields=*variants.calculated_price`,
    { headers }
  )
  check(products, { "produtos 200": (r) => r.status === 200 })

  const cart = http.post(
    `${API_URL}/store/carts`,
    JSON.stringify({ region_id: regionId }),
    { headers: { ...headers, "Content-Type": "application/json" } }
  )
  check(cart, { "carrinho 200": (r) => r.status === 200 })

  sleep(1)
}
