import { ChevronDownMini, Eye } from "@medusajs/icons"
import { Button, Popover, Text, toast } from "@medusajs/ui"
import { useState } from "react"
import { Link } from "react-router-dom"
import { ThemaError, errorText, themaApi, type StoreAccess } from "../../lib/thema/api"

type Visibility = "public" | "private"

const OPTIONS: { value: Visibility; label: string; hint: string }[] = [
  { value: "public", label: "Pública", hint: "Qualquer pessoa pode ver a loja." },
  { value: "private", label: "Privada", hint: "Os visitantes precisam da senha para entrar." },
]

/** Seletor Pública / Privada. Abre um popover com duas opções e o botão de confirmar. */
export const AccessMenu = ({
  store,
  onChanged,
}: {
  store: StoreAccess
  onChanged: () => void
}) => {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Visibility>(store.visibility)
  const [needsPassword, setNeedsPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  const firstLaunch = store.launchedAt === null && selected === "public"
  const unchanged = selected === store.visibility

  const onOpenChange = (next: boolean) => {
    if (saving) {
      return
    }
    setOpen(next)
    if (next) {
      setSelected(store.visibility)
      setNeedsPassword(false)
    }
  }

  const confirm = async () => {
    setSaving(true)
    try {
      const r = await themaApi.saveSettings({ visibility: selected })
      setOpen(false)
      toast.success(
        r.store.visibility === "public"
          ? "A loja agora está pública."
          : "A loja agora está privada."
      )
      onChanged()
    } catch (e) {
      if (e instanceof ThemaError && e.code === "thema_password_required") {
        setNeedsPassword(true)
      } else {
        toast.error(errorText(e))
      }
    } finally {
      setSaving(false)
    }
  }

  const label = store.visibility === "public" ? "Loja pública" : "Loja privada"

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <Button
          size="small"
          variant="secondary"
          aria-label={`Acesso à loja: ${store.visibility === "public" ? "pública" : "privada"}. Alterar`}
        >
          <Eye />
          {label}
          <ChevronDownMini />
        </Button>
      </Popover.Trigger>
      <Popover.Content
        align="end"
        sideOffset={4}
        aria-label="Acesso à loja"
        className="flex w-[320px] max-w-[92vw] flex-col gap-y-4 p-4"
      >
        <fieldset className="flex flex-col gap-y-3 border-0 p-0">
          <legend className="txt-compact-small-plus mb-2">Quem pode ver a loja</legend>
          {OPTIONS.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-start gap-x-2">
              <input
                type="radio"
                name="thema-visibility"
                value={o.value}
                checked={selected === o.value}
                onChange={() => {
                  setSelected(o.value)
                  setNeedsPassword(false)
                }}
                className="mt-1 size-4 accent-[var(--bg-interactive)]"
              />
              <span className="flex flex-col">
                <span className="txt-compact-small-plus">{o.label}</span>
                <Text size="small" className="text-ui-fg-subtle">
                  {o.hint}
                </Text>
              </span>
            </label>
          ))}
        </fieldset>

        {needsPassword && (
          <Text size="small" className="text-ui-fg-error" role="alert">
            Defina uma senha antes de tornar a loja privada.{" "}
            <Link to="/thema/preferencias" className="underline">
              Ir para Preferências
            </Link>
          </Text>
        )}

        <div className="flex justify-end">
          <Button
            size="small"
            isLoading={saving}
            disabled={unchanged}
            onClick={confirm}
          >
            {firstLaunch ? "Lançar loja" : "Atualizar"}
          </Button>
        </div>
      </Popover.Content>
    </Popover>
  )
}
