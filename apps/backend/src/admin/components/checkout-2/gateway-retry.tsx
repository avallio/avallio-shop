import { Alert, Label, Switch, Text } from "@medusajs/ui"
import {
  PAYMENTS_DEFAULTS,
  PAYMENTS_KEY,
  canRetry,
  gatewayLabel,
  type PaymentsStore,
} from "../../lib/checkout-2/payments"
import { usePersisted } from "../../lib/checkout-2/use-persisted"
import { HelpText, LoadingSkeleton, Section } from "./fields"
import { EditorColumn } from "./page-layout"

export const GatewayRetry = () => {
  const [store, update] = usePersisted<PaymentsStore>(
    PAYMENTS_KEY,
    PAYMENTS_DEFAULTS
  )
  if (!store) {
    return <LoadingSkeleton />
  }
  const ok = canRetry(store)
  const active = store.affiliations.filter((a) => a.active)

  return (
    <EditorColumn>
      <Section title="Retentativa transparente">
        <div className="flex items-start gap-x-3">
          <Switch
            id="gateway-retry"
            checked={store.retryEnabled && ok}
            disabled={!ok}
            onCheckedChange={(v) => update((s) => ({ ...s, retryEnabled: v }))}
          />
          <div>
            <Label htmlFor="gateway-retry" size="small" weight="plus">
              Tentar outras afiliações quando a primeira recusar o cartão
            </Label>
            <Text size="small" className="text-ui-fg-subtle mt-1">
              O sistema tenta aprovar o pagamento nas outras afiliações, sem o
              cliente perceber.
            </Text>
          </div>
        </div>
        {!ok && (
          <Alert variant="warning">
            Cadastre e ative pelo menos 2 afiliações para usar a retentativa.
          </Alert>
        )}
        <HelpText>
          Não prometemos mais aprovações: o resultado depende dos gateways e dos
          cartões. Alguns gateways limitam essa troca.
        </HelpText>
      </Section>

      <Section title="Ordem das tentativas">
        <HelpText>A ordem segue o cadastro das afiliações.</HelpText>
        {active.length === 0 ? (
          <HelpText>Nenhuma afiliação ativa.</HelpText>
        ) : (
          <ol className="txt-small list-decimal space-y-1 pl-5">
            {active.map((a) => (
              <li key={a.id}>
                {a.name}{" "}
                <span className="text-ui-fg-subtle">
                  ({gatewayLabel(a.gateway)})
                </span>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </EditorColumn>
  )
}
