import { Button, Container, Heading, Input, Text } from "@medusajs/ui"
import type { RulesSettings } from "../../lib/shared/rules"

const SAMPLE_ITEMS = [
  { title: "Produto de exemplo A", variant: "Padrão", price: 89.9, qty: 1 },
  { title: "Produto de exemplo B", variant: "Azul / M", price: 49.9, qty: 2 },
]

const money = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

/** Prévia de layout do carrinho com dados de exemplo. Não toca no carrinho da loja. */
export const CartPreview = ({ settings }: { settings: RulesSettings }) => {
  const subtotal = SAMPLE_ITEMS.reduce((sum, it) => sum + it.price * it.qty, 0)

  return (
    <Container className="p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Prévia</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Um carrinho de exemplo com os ajustes do rascunho.
        </Text>
      </div>

      <div className="flex flex-col gap-y-4 border-t px-6 py-4">
        {SAMPLE_ITEMS.map((it) => (
          <div key={it.title} className="flex items-center justify-between gap-x-3">
            <div className="flex items-center gap-x-3">
              <div className="bg-ui-bg-subtle h-12 w-12 rounded-md" />
              <div>
                <Text size="small" weight="plus">{it.title}</Text>
                <Text size="xsmall" className="text-ui-fg-subtle">{it.variant}</Text>
              </div>
            </div>
            <div className="text-right">
              <Text size="small" weight="plus">{money(it.price * it.qty)}</Text>
              <Text size="xsmall" className="text-ui-fg-subtle">Qtd. {it.qty}</Text>
            </div>
          </div>
        ))}

        {settings.maxItemsPerOrder > 0 && (
          <Text size="xsmall" className="text-ui-fg-subtle">
            Limite de {settings.maxItemsPerOrder} itens por pedido.
          </Text>
        )}
      </div>

      {settings.showShippingCalcInCart && (
        <div className="flex flex-col gap-y-2 border-t px-6 py-4">
          <Text size="small" weight="plus">Calcular frete</Text>
          <div className="flex gap-x-2">
            <Input placeholder="00000-000" disabled />
            <Button variant="secondary" size="small" disabled>Calcular</Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t px-6 py-4">
        <Text size="small" weight="plus">Subtotal</Text>
        <Text size="small" weight="plus">{money(subtotal)}</Text>
      </div>
    </Container>
  )
}
