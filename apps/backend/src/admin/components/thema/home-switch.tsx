import { Container, Heading, Hint, Label, Skeleton, Switch, Text, toast } from "@medusajs/ui"
import { useEffect, useId, useState } from "react"
import { errorText, themaApi } from "../../lib/thema/api"

/** Liga e desliga o tema publicado na vitrine. Salva na hora. */
export const HomeSwitch = () => {
  const [value, setValue] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)
  const id = useId()

  useEffect(() => {
    themaApi
      .getSettings()
      .then((r) => setValue(r.store.homeFromTheme))
      .catch((e) => {
        setValue(false)
        toast.error(errorText(e))
      })
  }, [])

  const change = async (next: boolean) => {
    setSaving(true)
    try {
      const r = await themaApi.saveSettings({ homeFromTheme: next })
      setValue(r.store.homeFromTheme)
      toast.success(next ? "A loja passa a usar o tema publicado." : "A loja volta ao layout anterior.")
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  if (value === null) {
    return <Skeleton className="h-[120px] w-full max-w-[880px]" />
  }

  return (
    <Container className="flex items-start gap-x-3 p-6 max-w-[880px]">
      <Switch id={id} checked={value} disabled={saving} onCheckedChange={change} />
      <div className="flex flex-col gap-y-1">
        <Label htmlFor={id} size="small" weight="plus">
          Usar o tema publicado na loja
        </Label>
        <Text size="small" className="text-ui-fg-subtle">
          Desligado, a loja mostra o layout de sempre. Ligado, a faixa de avisos, o cabeçalho, o rodapé, os cartões de produto e as
          seções da página inicial seguem o tema publicado. Produto, carrinho e checkout continuam com o layout atual.
        </Text>
        <Hint>Depois de salvar um tema publicado, a loja mostra a mudança em até 1 minuto.</Hint>
      </div>
    </Container>
  )
}
