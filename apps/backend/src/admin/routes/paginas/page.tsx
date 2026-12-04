import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DocumentText } from "@medusajs/icons"
import { Container, Heading, Text } from "@medusajs/ui"
import { PagesView } from "../../components/thema/pages-view"

const PagesPage = () => (
  <div className="flex flex-col gap-y-3">
    <Container className="px-6 py-4">
      <Heading level="h1">Páginas</Heading>
      <Text size="small" className="text-ui-fg-subtle mt-1">
        Páginas da loja, como Sobre nós e Termos de uso. As ocultas ficam só no painel.
      </Text>
    </Container>
    <PagesView />
  </div>
)

export const config = defineRouteConfig({
  label: "Páginas",
  icon: DocumentText,
  rank: 2,
})

export const handle = {
  breadcrumb: () => "Páginas",
}

export default PagesPage
