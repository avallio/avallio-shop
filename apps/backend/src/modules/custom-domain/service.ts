import { randomBytes } from "node:crypto"
import dns from "node:dns/promises"
import { Context } from "@medusajs/framework/types"
import {
  InjectManager,
  InjectTransactionManager,
  MedusaContext,
  MedusaError,
  MedusaService,
} from "@medusajs/framework/utils"
import CustomDomain from "./models/custom-domain"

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

export type DomainVerificationResult = {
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

const DEFAULT_SERVER_CNAME_TARGET = "app.avallio.com"
const DEFAULT_SERVER_APEX_IP = "76.76.21.21"

class CustomDomainModuleService extends MedusaService({
  CustomDomain,
}) {
  /**
   * Sanitiza e valida o formato FQDN (Fully Qualified Domain Name).
   * Remove protocolos, portas, caminhos e barras residuais.
   */
  async sanitizeDomain(rawDomain: string): Promise<string> {
    if (!rawDomain || typeof rawDomain !== "string") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "O domínio informado é inválido."
      )
    }

    let cleaned = rawDomain.trim().toLowerCase()

    // Remove http:// ou https://
    cleaned = cleaned.replace(/^https?:\/\//i, "")

    // Remove caminhos, portas e query strings
    cleaned = cleaned.split("/")[0]
    cleaned = cleaned.split("?")[0]
    cleaned = cleaned.split(":")[0]

    // Remove barras e pontos no início ou fim
    cleaned = cleaned.replace(/^\.+|\.+$/g, "")

    // Expressão regular RFC 1035 para FQDN válido (ex: loja.com.br, app.loja.com, www.site.co)
    const fqdnRegex =
      /^(?=.{3,253}$)(?!-)[a-z0-9\-_]{1,63}(?<!-)(\.[a-z0-9\-_]{1,63})*\.[a-z]{2,63}$/i

    if (!fqdnRegex.test(cleaned)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `O formato do domínio "${rawDomain}" não é um FQDN válido. Exemplo: loja.com.br ou www.minhaloja.com.br`
      )
    }

    return cleaned
  }

  /**
   * Gera um token criptograficamente seguro para o registro TXT de validação.
   */
  async generateVerificationToken(): Promise<string> {
    return `avallio-verify-${randomBytes(16).toString("hex")}`
  }

  /**
   * Constrói o payload de registros DNS recomendados para o apontamento.
   */
  async buildDnsPayload(
    customDomain: string,
    verificationToken: string,
    serverCnameTarget: string = DEFAULT_SERVER_CNAME_TARGET,
    serverApexIp: string = DEFAULT_SERVER_APEX_IP
  ): Promise<DnsRecordItem[]> {
    const twoPartTlds = [
      ".com.br",
      ".net.br",
      ".org.br",
      ".eco.br",
      ".emp.br",
      ".co.uk",
      ".com.ar",
      ".com.mx",
    ]
    const hasTwoPartTld = twoPartTlds.some((tld) => customDomain.endsWith(tld))
    const parts = customDomain.split(".")
    const apexPartsCount = hasTwoPartTld ? 3 : 2
    const isSubdomain = parts.length > apexPartsCount && parts[0] !== "www"

    const records: DnsRecordItem[] = []

    // 1. Registro CNAME para subdomínios ou www
    if (isSubdomain) {
      records.push({
        type: "CNAME",
        host: parts[0],
        value: serverCnameTarget,
        ttl: 3600,
        purpose: "Apontamento do subdomínio para a infraestrutura Avallio",
        status: "pending",
      })
    } else {
      // Se for domínio apex (loja.com.br) ou www
      records.push({
        type: "CNAME",
        host: "www",
        value: serverCnameTarget,
        ttl: 3600,
        purpose: "Apontamento do prefixo www para a Avallio",
        status: "pending",
      })

      records.push({
        type: "A",
        host: "@",
        value: serverApexIp,
        ttl: 3600,
        purpose: "Apontamento do domínio raiz (@) para o IP do cluster Avallio",
        status: "pending",
      })
    }

    // 2. Registro TXT para comprovação de propriedade do domínio
    const txtHost = isSubdomain
      ? `_avallio-challenge.${parts[0]}`
      : "_avallio-challenge"

    records.push({
      type: "TXT",
      host: txtHost,
      value: verificationToken,
      ttl: 3600,
      purpose: "Verificação de autoridade e emissão de certificado SSL",
      status: "pending",
    })

    return records
  }

  /**
   * Obtém a configuração de domínio da loja ou provisiona o registro inicial com o domínio padrão.
   */
  @InjectManager()
  async getOrCreateStoreDomain(
    storeId: string,
    storeName?: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const list = await this.listCustomDomains(
      { store_id: storeId },
      { take: 1 },
      sharedContext
    )

    if (list.length > 0) {
      return list[0]
    }

    // Gera o domínio padrão baseado no nome ou id da loja
    const cleanHandle = (storeName || "loja")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "loja"

    const suffix = storeId.replace(/^store_/, "").slice(-6).toLowerCase()
    const defaultDomain = `${cleanHandle}-${suffix}.avallio.com`

    const created = await this.createCustomDomains(
      {
        store_id: storeId,
        custom_domain: null,
        default_domain: defaultDomain,
        verification_token: null,
        status: "fallback_default",
        ssl_status: null,
        dns_records: null,
      },
      sharedContext
    )

    return created
  }

  /**
   * Registra ou atualiza um domínio próprio da loja.
   */
  @InjectManager()
  async setCustomDomain(
    storeId: string,
    rawDomain: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.setCustomDomain_(storeId, rawDomain, sharedContext)
  }

  @InjectTransactionManager()
  protected async setCustomDomain_(
    storeId: string,
    rawDomain: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const sanitized = await this.sanitizeDomain(rawDomain)

    // Verifica se já está em uso por outra loja
    const existingDomain = await this.listCustomDomains(
      { custom_domain: sanitized },
      { take: 1 },
      sharedContext
    )

    if (existingDomain.length > 0 && existingDomain[0].store_id !== storeId) {
      throw new MedusaError(
        MedusaError.Types.DUPLICATE_ERROR,
        `O domínio "${sanitized}" já está associado a outra loja no sistema.`
      )
    }

    const currentConfig = await this.getOrCreateStoreDomain(
      storeId,
      undefined,
      sharedContext
    )

    // Se o domínio for idêntico ao atual e já estiver ativo, mantém o token
    const token =
      currentConfig.custom_domain === sanitized &&
      currentConfig.verification_token
        ? currentConfig.verification_token
        : await this.generateVerificationToken()

    const dnsRecords = await this.buildDnsPayload(sanitized, token)

    const updated = await this.updateCustomDomains(
      {
        id: currentConfig.id,
        custom_domain: sanitized,
        verification_token: token,
        status: "pending_verification",
        ssl_status: "pending",
        dns_records: dnsRecords as unknown as Record<string, unknown>,
      },
      sharedContext
    )

    return updated
  }

  /**
   * Executa a resolução e verificação ativa de DNS (TXT, CNAME, A).
   */
  @InjectManager()
  async verifyDomain(
    storeId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{
    domain_config: any
    verification: DomainVerificationResult
  }> {
    return await this.verifyDomain_(storeId, sharedContext)
  }

  @InjectTransactionManager()
  protected async verifyDomain_(
    storeId: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{
    domain_config: any
    verification: DomainVerificationResult
  }> {
    const current = await this.getOrCreateStoreDomain(
      storeId,
      undefined,
      sharedContext
    )

    if (!current.custom_domain || !current.verification_token) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Nenhum domínio personalizado configurado para validação nesta loja."
      )
    }

    const customDomain = current.custom_domain
    const token = current.verification_token
    const records =
      (current.dns_records as unknown as DnsRecordItem[]) || []

    const verificationBreakdown: DomainVerificationResult["records"] = []
    let allRecordsValid = true

    // Valida cada registro especificado
    const updatedRecords: DnsRecordItem[] = []

    for (const record of records) {
      let targetQueryHost: string
      if (record.host === "@") {
        targetQueryHost = customDomain.replace(/^www\./, "")
      } else if (record.host === "www") {
        targetQueryHost = `www.${customDomain.replace(/^www\./, "")}`
      } else if (record.host.startsWith("_avallio-challenge")) {
        const apexDomain = customDomain.replace(/^www\./, "")
        targetQueryHost = `${record.host}.${apexDomain}`
      } else {
        if (customDomain.startsWith(`${record.host}.`)) {
          targetQueryHost = customDomain
        } else {
          targetQueryHost = `${record.host}.${customDomain}`
        }
      }

      let recordVerified = false
      let actualValue: string | string[] | undefined
      let errorDesc: string | undefined

      try {
        if (record.type === "TXT") {
          // Consulta TXT com timeout
          const txtRecords = await dns.resolveTxt(targetQueryHost)
          const flatValues = txtRecords.flat()
          actualValue = flatValues

          recordVerified = flatValues.some(
            (val) => val === token || val.includes(token)
          )

          if (!recordVerified) {
            errorDesc = `Registro TXT encontrado mas o token não confere. Encontrado: ${flatValues.join(", ")}`
          }
        } else if (record.type === "CNAME") {
          try {
            const cnames = await dns.resolveCname(targetQueryHost)
            actualValue = cnames
            recordVerified = cnames.some((c) =>
              c.toLowerCase().includes(record.value.toLowerCase())
            )
            if (!recordVerified) {
              errorDesc = `CNAME aponta para "${cnames.join(", ")}", esperado "${record.value}".`
            }
          } catch (cnameErr: any) {
            if (cnameErr.code === "ENODATA" || cnameErr.code === "ENOTFOUND") {
              errorDesc = `Registro CNAME não localizado para ${targetQueryHost}.`
            } else {
              errorDesc = `Erro ao consultar CNAME: ${cnameErr.message}`
            }
          }
        } else if (record.type === "A") {
          try {
            const aRecords = await dns.resolve4(targetQueryHost)
            actualValue = aRecords
            recordVerified = aRecords.includes(record.value)
            if (!recordVerified) {
              errorDesc = `Registro A aponta para [${aRecords.join(", ")}], esperado "${record.value}".`
            }
          } catch (aErr: any) {
            errorDesc = `Registro A não localizado para ${targetQueryHost}.`
          }
        }
      } catch (dnsErr: any) {
        if (dnsErr.code === "ENOTFOUND" || dnsErr.code === "ENODATA") {
          errorDesc = "Registro ainda não propagado nos servidores de DNS (ENOTFOUND)."
        } else if (dnsErr.name === "AbortError" || dnsErr.code === "ETIMEOUT") {
          errorDesc = "Tempo limite (timeout) excedido ao consultar o servidor DNS."
        } else {
          errorDesc = `Falha na consulta DNS: ${dnsErr.message || dnsErr.code}`
        }
      }

      if (!recordVerified) {
        allRecordsValid = false
      }

      updatedRecords.push({
        ...record,
        status: recordVerified ? "verified" : "failed",
        last_checked_at: new Date().toISOString(),
        error_message: recordVerified ? undefined : errorDesc,
      })

      verificationBreakdown.push({
        type: record.type,
        host: record.host,
        expected: record.value,
        actual: actualValue,
        verified: recordVerified,
        error: recordVerified ? undefined : errorDesc,
      })
    }

    const txtPassed = updatedRecords
      .filter((r) => r.type === "TXT")
      .every((r) => r.status === "verified")
    const routingPassed = updatedRecords
      .filter((r) => r.type === "CNAME" || r.type === "A")
      .some((r) => r.status === "verified")

    const isOverallSuccess = txtPassed && routingPassed

    const newStatus: DomainStatus = isOverallSuccess ? "active" : "failed"
    const newSslStatus: SslStatus = isOverallSuccess ? "active" : "pending"

    const updatedConfig = await this.updateCustomDomains(
      {
        id: current.id,
        status: newStatus,
        ssl_status: newSslStatus,
        dns_records: updatedRecords as unknown as Record<string, unknown>,
      },
      sharedContext
    )

    return {
      domain_config: updatedConfig,
      verification: {
        verified: isOverallSuccess,
        status: newStatus,
        records: verificationBreakdown,
      },
    }
  }

  /**
   * Remove o domínio próprio e retorna ao domínio padrão do sistema.
   */
  @InjectManager()
  async removeCustomDomain(
    storeId: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.removeCustomDomain_(storeId, sharedContext)
  }

  @InjectTransactionManager()
  protected async removeCustomDomain_(
    storeId: string,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const current = await this.getOrCreateStoreDomain(
      storeId,
      undefined,
      sharedContext
    )

    const updated = await this.updateCustomDomains(
      {
        id: current.id,
        custom_domain: null,
        verification_token: null,
        status: "fallback_default",
        ssl_status: null,
        dns_records: null,
      },
      sharedContext
    )

    return updated
  }
}

export default CustomDomainModuleService
