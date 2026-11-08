import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { ArrowUpRightOnBox, SquareTwoStack } from "@medusajs/icons"
import { Button, Container, Heading, Text, toast } from "@medusajs/ui"

const STOREFRONT_URL = (
  import.meta.env.VITE_STOREFRONT_URL || "http://localhost:8000"
).replace(/\/$/, "")

/** Link público do produto na vitrine, com ações de copiar e visualizar. */
const ProductUrlWidget = ({ data }: DetailWidgetProps<AdminProduct>) => {
  const url = `${STOREFRONT_URL}/products/${data.handle}`
  const published = data.status === "published"

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Link copiado.")
    } catch {
      toast.error("Não foi possível copiar o link.")
    }
  }

  return (
    <Container className="flex flex-col gap-y-3 px-6 py-4">
      <Heading level="h2">Link do produto</Heading>
      <Text size="small" className="text-ui-fg-subtle break-all">
        {url}
      </Text>
      {!published && (
        <Text size="small" className="text-ui-fg-muted">
          Publique o produto para visualizar na loja.
        </Text>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="small" variant="secondary" onClick={copy}>
          <SquareTwoStack />
          Copiar link
        </Button>
        {published ? (
          <Button size="small" variant="secondary" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <ArrowUpRightOnBox />
              Visualizar online
            </a>
          </Button>
        ) : (
          <Button size="small" variant="secondary" disabled>
            <ArrowUpRightOnBox />
            Visualizar online
          </Button>
        )}
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.side",
})

export default ProductUrlWidget
