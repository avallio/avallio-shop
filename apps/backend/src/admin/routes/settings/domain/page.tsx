import { defineRouteConfig } from "@medusajs/admin-sdk"
import {
  ArrowPath,
  ArrowUpRightOnBox,
  CheckCircleSolid,
  ExclamationCircleSolid,
  Globe,
  SquareTwoStack,
  Trash,
  XCircleSolid,
} from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Hint,
  Input,
  Prompt,
  Table,
  Text,
  clx,
} from "@medusajs/ui"
import { useEffect, useState } from "react"
import {
  CustomDomainConfig,
  domainApi,
  DomainStatus,
} from "../../../lib/domain/api"

export const config = defineRouteConfig({
  label: "Domínio",
  icon: Globe,
})

const DomainSettingsPage = () => {
  const [loading, setLoading] = useState<boolean>(true)
  const [configData, setConfigData] = useState<CustomDomainConfig | null>(null)
  const [domainInput, setDomainInput] = useState<string>("")
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [isVerifying, setIsVerifying] = useState<boolean>(false)
  const [isRemoving, setIsRemoving] = useState<boolean>(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "info"
    message: string
  } | null>(null)

  // Carrega as configurações de domínio ao montar a página
  const loadDomainConfig = async () => {
    try {
      setLoading(true)
      const res = await domainApi.getConfig()
      setConfigData(res.domain_config)
      if (res.domain_config.custom_domain) {
        setDomainInput(res.domain_config.custom_domain)
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "Erro ao carregar configurações de domínio.",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDomainConfig()
  }, [])

  // Copia texto para a área de transferência com feedback visual temporário
  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2500)
    } catch {
      // Fallback
      setCopiedKey(null)
    }
  }

  // Salva ou atualiza o domínio customizado
  const handleSaveDomain = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!domainInput.trim()) {
      setFeedback({
        type: "error",
        message: "Por favor, informe o domínio desejado antes de salvar.",
      })
      return
    }

    try {
      setIsSaving(true)
      setFeedback(null)
      const res = await domainApi.setDomain(domainInput)
      setConfigData(res.domain_config)
      setFeedback({
        type: "success",
        message:
          "Domínio cadastrado com sucesso! Crie os apontamentos DNS abaixo no seu provedor de domínio.",
      })
    } catch (err: any) {
      setFeedback({
        type: "error",
        message:
          err.message ||
          "Não foi possível salvar o domínio. Verifique o formato informado.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Executa checagem ativa nos servidores de DNS
  const handleVerifyDns = async () => {
    try {
      setIsVerifying(true)
      setFeedback(null)
      const res = await domainApi.verifyDomain()
      setConfigData(res.domain_config)

      if (res.verification.verified) {
        setFeedback({
          type: "success",
          message:
            "Parabéns! Apontamento de DNS validado com sucesso. Seu domínio está ativo e seguro.",
        })
      } else {
        setFeedback({
          type: "error",
          message:
            "A verificação ainda não detectou os registros corretos. A propagação de DNS pode levar até 24h dependendo da operadora.",
        })
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "Falha ao verificar registros de DNS.",
      })
    } finally {
      setIsVerifying(false)
    }
  }

  // Remove o domínio próprio e retorna ao padrão
  const handleRemoveDomain = async () => {
    try {
      setIsRemoving(true)
      setFeedback(null)
      const res = await domainApi.removeDomain()
      setConfigData(res.domain_config)
      setDomainInput("")
      setFeedback({
        type: "info",
        message:
          "Domínio próprio desvinculado. Sua loja voltou a utilizar o endereço padrão do sistema.",
      })
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err.message || "Erro ao remover o domínio.",
      })
    } finally {
      setIsRemoving(false)
    }
  }

  const renderStatusBadge = (status?: DomainStatus) => {
    switch (status) {
      case "active":
        return (
          <Badge color="green" className="flex items-center gap-x-1.5 px-2.5 py-1">
            <CheckCircleSolid className="text-ui-tag-green-icon h-4 w-4" />
            <span className="font-medium">Ativo e Conectado</span>
          </Badge>
        )
      case "pending_verification":
        return (
          <Badge color="orange" className="flex items-center gap-x-1.5 px-2.5 py-1">
            <ExclamationCircleSolid className="text-ui-tag-orange-icon h-4 w-4" />
            <span className="font-medium">Verificação Pendente</span>
          </Badge>
        )
      case "failed":
        return (
          <Badge color="red" className="flex items-center gap-x-1.5 px-2.5 py-1">
            <XCircleSolid className="text-ui-tag-red-icon h-4 w-4" />
            <span className="font-medium">Falha na Verificação</span>
          </Badge>
        )
      case "fallback_default":
      default:
        return (
          <Badge color="grey" className="flex items-center gap-x-1.5 px-2.5 py-1">
            <Globe className="text-ui-fg-subtle h-4 w-4" />
            <span className="font-medium">Domínio Padrão Ativo</span>
          </Badge>
        )
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[500px] flex-col items-center justify-center gap-y-3">
        <ArrowPath className="text-ui-fg-muted h-6 w-6 animate-spin" />
        <Text className="text-ui-fg-subtle text-sm">Carregando configurações de domínio...</Text>
      </div>
    )
  }

  const defaultDomainUrl = configData?.default_domain
    ? `https://${configData.default_domain}`
    : "https://loja.avallio.com"

  const customDomainUrl = configData?.custom_domain
    ? `https://${configData.custom_domain}`
    : null

  const hasCustomDomain = Boolean(configData?.custom_domain)

  return (
    <div className="flex flex-col gap-y-6 pb-12 max-w-5xl mx-auto">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Heading level="h1" className="text-2xl font-semibold tracking-tight">
            Domínio da Loja
          </Heading>
          <Text className="text-ui-fg-subtle text-sm mt-1">
            Gerencie os endereços de acesso à sua loja virtual e conecte seu domínio personalizado.
          </Text>
        </div>
        <div>{renderStatusBadge(configData?.status)}</div>
      </div>

      {/* Alerta de Feedback */}
      {feedback && (
        <div
          className={clx(
            "rounded-lg border p-4 text-sm flex items-start justify-between gap-x-3 transition-all",
            feedback.type === "success" &&
              "bg-ui-bg-subtle-hover border-ui-border-base text-ui-fg-base",
            feedback.type === "error" &&
              "bg-ui-tag-red-bg border-ui-tag-red-border text-ui-tag-red-text",
            feedback.type === "info" &&
              "bg-ui-bg-subtle border-ui-border-base text-ui-fg-subtle"
          )}
        >
          <div className="flex items-center gap-x-2">
            {feedback.type === "success" && (
              <CheckCircleSolid className="h-5 w-5 text-ui-tag-green-icon flex-shrink-0" />
            )}
            {feedback.type === "error" && (
              <XCircleSolid className="h-5 w-5 text-ui-tag-red-icon flex-shrink-0" />
            )}
            {feedback.type === "info" && (
              <Globe className="h-5 w-5 text-ui-fg-subtle flex-shrink-0" />
            )}
            <Text className="font-medium">{feedback.message}</Text>
          </div>
          <Button
            size="small"
            variant="transparent"
            onClick={() => setFeedback(null)}
            className="text-xs text-ui-fg-muted hover:text-ui-fg-base"
          >
            Fechar
          </Button>
        </div>
      )}

      {/* Card: Domínio Padrão do Sistema */}
      <Container className="p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-ui-border-base">
          <div>
            <div className="flex items-center gap-x-2">
              <Heading level="h2" className="text-base font-semibold">
                Domínio Padrão do Sistema
              </Heading>
              <Badge color="blue" size="xsmall">
                Seguro & Automático
              </Badge>
            </div>
            <Text className="text-ui-fg-subtle text-xs mt-1">
              Endereço gratuito provisionado automaticamente pela infraestrutura Avallio.
            </Text>
          </div>
        </div>

        <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-lg bg-ui-bg-subtle p-3.5 border border-ui-border-base">
          <div className="flex items-center gap-x-3 overflow-hidden">
            <Globe className="h-5 w-5 text-ui-fg-muted flex-shrink-0" />
            <code className="text-sm font-mono text-ui-fg-base truncate">
              {configData?.default_domain || "loja.avallio.com"}
            </code>
          </div>

          <div className="flex items-center gap-x-2 flex-shrink-0">
            <Button
              size="small"
              variant="secondary"
              onClick={() =>
                copyToClipboard(
                  configData?.default_domain || "",
                  "default-domain"
                )
              }
            >
              <SquareTwoStack className="h-4 w-4" />
              {copiedKey === "default-domain" ? "Copiado!" : "Copiar link"}
            </Button>

            <a
              href={defaultDomainUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex"
            >
              <Button size="small" variant="transparent">
                <ArrowUpRightOnBox className="h-4 w-4" />
                Visualizar
              </Button>
            </a>
          </div>
        </div>

        <Hint className="mt-3 text-xs text-ui-fg-muted flex items-center gap-x-1.5">
          <span>ℹ️</span>
          <span>
            Este domínio está sempre disponível como rota de contingência caso seu domínio próprio enfrente indisponibilidade externa.
          </span>
        </Hint>
      </Container>

      {/* Card: Domínio Próprio */}
      <Container className="p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-ui-border-base">
          <div>
            <Heading level="h2" className="text-base font-semibold">
              Domínio Próprio (Personalizado)
            </Heading>
            <Text className="text-ui-fg-subtle text-xs mt-1">
              Conecte seu próprio domínio ou subdomínio (ex: <code>minhaloja.com.br</code> ou <code>shop.loja.com</code>) para fortalecer sua marca.
            </Text>
          </div>

          {hasCustomDomain && (
            <Prompt>
              <Prompt.Trigger asChild>
                <Button
                  size="small"
                  variant="danger"
                  disabled={isRemoving}
                  className="flex items-center gap-x-1.5"
                >
                  <Trash className="h-4 w-4" />
                  Remover Domínio
                </Button>
              </Prompt.Trigger>
              <Prompt.Content>
                <Prompt.Header>
                  <Prompt.Title>Remover Domínio Próprio?</Prompt.Title>
                  <Prompt.Description>
                    Tem certeza de que deseja remover o domínio <strong>{configData?.custom_domain}</strong>? Sua loja virtual voltará imediatamente a operar através do domínio padrão do sistema (<code>{configData?.default_domain}</code>).
                  </Prompt.Description>
                </Prompt.Header>
                <Prompt.Footer>
                  <Prompt.Cancel>Cancelar</Prompt.Cancel>
                  <Prompt.Action onClick={handleRemoveDomain}>
                    Sim, Remover Domínio
                  </Prompt.Action>
                </Prompt.Footer>
              </Prompt.Content>
            </Prompt>
          )}
        </div>

        <form onSubmit={handleSaveDomain} className="mt-5 flex flex-col gap-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-medium text-ui-fg-subtle mb-1.5">
                Nome do Domínio
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-sm text-ui-fg-muted select-none">
                  https://
                </span>
                <Input
                  type="text"
                  placeholder="www.minhaloja.com.br ou loja.com.br"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  className="pl-20 text-sm"
                  disabled={isSaving || isVerifying}
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isSaving || !domainInput.trim()}
              className="flex-shrink-0 w-full sm:w-auto"
            >
              {isSaving ? (
                <>
                  <ArrowPath className="h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar e Gerar DNS"
              )}
            </Button>
          </div>

          <Hint className="text-xs text-ui-fg-muted">
            Você pode cadastrar domínios com ou sem o prefixo <code>www</code>, ou qualquer subdomínio específico.
          </Hint>
        </form>
      </Container>

      {/* Card: Instruções e Tabela de Registros DNS */}
      {hasCustomDomain && configData?.dns_records && configData.dns_records.length > 0 && (
        <Container className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-ui-border-base">
            <div>
              <Heading level="h2" className="text-base font-semibold">
                Instruções de Apontamento de DNS
              </Heading>
              <Text className="text-ui-fg-subtle text-xs mt-1">
                Acesse o painel do provedor onde você comprou seu domínio (Cloudflare, Registro.br, GoDaddy, Hostinger) e adicione os seguintes registros:
              </Text>
            </div>

            <Button
              size="small"
              variant="secondary"
              onClick={handleVerifyDns}
              disabled={isVerifying}
              className="flex items-center gap-x-2 flex-shrink-0"
            >
              <ArrowPath className={clx("h-4 w-4", isVerifying && "animate-spin")} />
              {isVerifying ? "Verificando Apontamento..." : "Verificar Apontamento Agora"}
            </Button>
          </div>

          {/* Tabela de DNS */}
          <div className="mt-4 overflow-x-auto border rounded-lg border-ui-border-base">
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell className="w-24">Tipo</Table.HeaderCell>
                  <Table.HeaderCell className="w-48">Nome / Host</Table.HeaderCell>
                  <Table.HeaderCell>Valor / Destino</Table.HeaderCell>
                  <Table.HeaderCell className="w-24">TTL</Table.HeaderCell>
                  <Table.HeaderCell className="w-36 text-right">Status</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {configData.dns_records.map((record, index) => {
                  const hostCopyKey = `host-${index}`
                  const valCopyKey = `val-${index}`
                  const isRecordVerified = record.status === "verified"

                  return (
                    <Table.Row key={`${record.type}-${record.host}-${index}`}>
                      {/* Tipo */}
                      <Table.Cell>
                        <Badge
                          color={
                            record.type === "CNAME"
                              ? "blue"
                              : record.type === "TXT"
                              ? "purple"
                              : "green"
                          }
                          size="small"
                          className="font-mono font-bold"
                        >
                          {record.type}
                        </Badge>
                      </Table.Cell>

                      {/* Host */}
                      <Table.Cell>
                        <div className="flex items-center justify-between gap-x-2">
                          <code className="text-xs font-mono font-medium text-ui-fg-base">
                            {record.host}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(record.host, hostCopyKey)}
                            title="Copiar Host"
                            className="text-ui-fg-muted hover:text-ui-fg-base p-1 transition-colors"
                          >
                            <SquareTwoStack className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </Table.Cell>

                      {/* Valor / Destino */}
                      <Table.Cell>
                        <div className="flex items-center justify-between gap-x-3">
                          <div className="flex flex-col">
                            <code className="text-xs font-mono text-ui-fg-base break-all">
                              {record.value}
                            </code>
                            <span className="text-[11px] text-ui-fg-muted mt-0.5">
                              {record.purpose}
                            </span>
                            {record.error_message && (
                              <span className="text-[11px] text-ui-tag-red-text mt-0.5">
                                ⚠ {record.error_message}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(record.value, valCopyKey)}
                            title="Copiar Valor"
                            className="text-ui-fg-muted hover:text-ui-fg-base p-1 transition-colors flex-shrink-0"
                          >
                            <SquareTwoStack className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </Table.Cell>

                      {/* TTL */}
                      <Table.Cell>
                        <span className="text-xs text-ui-fg-subtle">
                          {record.ttl}s (Auto)
                        </span>
                      </Table.Cell>

                      {/* Status */}
                      <Table.Cell className="text-right">
                        {isRecordVerified ? (
                          <Badge color="green" size="xsmall" className="inline-flex gap-x-1">
                            <CheckCircleSolid className="h-3.5 w-3.5" />
                            <span>Verificado</span>
                          </Badge>
                        ) : (
                          <Badge color="orange" size="xsmall" className="inline-flex gap-x-1">
                            <ExclamationCircleSolid className="h-3.5 w-3.5" />
                            <span>Pendente</span>
                          </Badge>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  )
                })}
              </Table.Body>
            </Table>
          </div>

          {/* Guia Rápido de Ajuda */}
          <div className="mt-5 p-4 rounded-lg bg-ui-bg-subtle border border-ui-border-base flex flex-col gap-y-2">
            <Text className="text-xs font-semibold text-ui-fg-base">
              Passo a passo para ativar o seu domínio:
            </Text>
            <ol className="text-xs text-ui-fg-subtle list-decimal list-inside space-y-1.5 pl-1">
              <li>
                Acesse a zona de DNS no painel onde seu domínio foi registrado (ex: Cloudflare, Registro.br, Hostinger).
              </li>
              <li>
                Adicione o registro <strong>CNAME</strong> e o registro de validação <strong>TXT</strong> conforme exibidos na tabela acima.
              </li>
              <li>
                Aguarde alguns minutos para que a rede mundial de DNS propague as alterações e clique em <strong>"Verificar Apontamento Agora"</strong>.
              </li>
            </ol>
          </div>
        </Container>
      )}
    </div>
  )
}

export default DomainSettingsPage

