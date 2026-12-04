import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Globe } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { PageLayout } from "../../components/shared/page-layout"
import { ArgentinaMarketStatus, marketsApi } from "../../lib/markets/api"

const MercadosPage = () => {
  const [status, setStatus] = useState<ArgentinaMarketStatus | null>(null)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      setStatus(await marketsApi.getArgentina())
    } catch (err: any) {
      setError(err?.message || "Não foi possível carregar o mercado.")
    }
  }

  useEffect(() => {
    load()
  }, [])

  const enable = async () => {
    try {
      setIsSaving(true)
      setError(null)
      await marketsApi.enableArgentina()
      await load()
    } catch (err: any) {
      setError(err?.message || "Não foi possível ativar a Argentina.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <PageLayout
      title="Mercados"
      description="Ative a venda em cada país. Ao ativar, a loja configura a região, a moeda, o idioma, os impostos, o frete e os preços."
    >
      <Container className="p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <Heading level="h2">Argentina</Heading>
            <Text className="text-ui-fg-subtle">
              Moeda ARS, idioma espanhol (es-AR) e região "Argentina".
            </Text>
          </div>
          {status?.enabled ? (
            <Badge color="green">Ativo</Badge>
          ) : (
            <Button variant="primary" onClick={enable} isLoading={isSaving} disabled={!status || isSaving}>
              Vender na Argentina
            </Button>
          )}
        </div>
        {error && (
          <div className="px-6 pb-4">
            <Text className="text-ui-fg-error">{error}</Text>
          </div>
        )}
      </Container>
    </PageLayout>
  )
}

export const config = defineRouteConfig({
  label: "Mercados",
  icon: Globe,
  rank: -1,
})

export const handle = {
  breadcrumb: () => "Mercados",
}

export default MercadosPage
