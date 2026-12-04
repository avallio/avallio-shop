import Avallio from "@medusajs/js-sdk"

declare const __BACKEND_URL__: string | undefined

const sdk = new Avallio({
  baseUrl: __BACKEND_URL__ || "/",
  auth: { type: "session" },
})

export type DomainStatus =
  | "active"
  | "pending_verification"
  | "failed"
  | "fallback_default"

export type SslStatus = "pending" | "active" | "error" | null

export type DnsRecordItem = {
  type: "CNAME" | "TXT" | "A"
  host: string
  value: string
  ttl: number
  purpose: string
  status?: "pending" | "verified" | "failed"
  last_checked_at?: string
  error_message?: string
}

export type CustomDomainConfig = {
  id: string
  store_id: string
  custom_domain: string | null
  default_domain: string
  verification_token: string | null
  status: DomainStatus
  ssl_status: SslStatus
  dns_records: DnsRecordItem[] | null
  created_at: string
  updated_at: string
}

export type VerifyDomainResult = {
  domain_config: CustomDomainConfig
  verification: {
    verified: boolean
    status: DomainStatus
    records: Array<{
      type: "CNAME" | "TXT" | "A"
      host: string
      expected: string
      actual?: string | string[]
      verified: boolean
      error?: string
    }>
  }
}

export const domainApi = {
  async getConfig(): Promise<{ domain_config: CustomDomainConfig }> {
    return await sdk.client.fetch<{ domain_config: CustomDomainConfig }>(
      "/admin/custom-domains"
    )
  },

  async setDomain(
    domain: string
  ): Promise<{ domain_config: CustomDomainConfig }> {
    return await sdk.client.fetch<{ domain_config: CustomDomainConfig }>(
      "/admin/custom-domains",
      {
        method: "POST",
        body: { domain },
      }
    )
  },

  async verifyDomain(): Promise<VerifyDomainResult> {
    return await sdk.client.fetch<VerifyDomainResult>(
      "/admin/custom-domains/verify",
      {
        method: "POST",
        body: {},
      }
    )
  },

  async removeDomain(): Promise<{
    domain_config: CustomDomainConfig
    message: string
  }> {
    return await sdk.client.fetch<{
      domain_config: CustomDomainConfig
      message: string
    }>("/admin/custom-domains", {
      method: "DELETE",
    })
  },
}

