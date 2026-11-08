import { Eye, EyeSlash } from "@medusajs/icons"
import {
  Button,
  Checkbox,
  Container,
  Heading,
  Hint,
  Input,
  Label,
  Skeleton,
  Switch,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useEffect, useId, useRef, useState } from "react"
import { ThemaError, errorText, themaApi, type PrivateView } from "../../lib/thema/api"

const MESSAGE_MAX = 500

type Errors = Partial<Record<"password" | "visitorMessage", string>>

export const PreferencesForm = () => {
  const [loaded, setLoaded] = useState<PrivateView | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(true)
  const [passwordSet, setPasswordSet] = useState(false)
  const [password, setPassword] = useState("")
  const [shown, setShown] = useState(false)
  const [message, setMessage] = useState("")
  const [b2b, setB2b] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const ids = { password: useId(), message: useId(), b2b: useId(), sw: useId() }

  const apply = (v: PrivateView) => {
    setLoaded(v)
    setEnabled(v.enabled)
    setPasswordSet(v.passwordSet)
    setMessage(v.visitorMessage)
    setB2b(v.b2bOnly)
  }

  const load = async () => {
    try {
      apply((await themaApi.getSettings()).privateSettings)
      setLoadError(null)
    } catch (e) {
      setLoadError(errorText(e))
    }
  }

  useEffect(() => {
    void load()
  }, [])

  if (loadError && !loaded) {
    return (
      <Container className="flex flex-col items-start gap-y-3 p-6">
        <Heading level="h2">Não foi possível carregar as preferências</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Nada foi alterado. {loadError}
        </Text>
        <Button size="small" onClick={load}>
          Tentar de novo
        </Button>
      </Container>
    )
  }

  if (!loaded) {
    return (
      <div role="status" aria-busy="true" aria-label="Carregando preferências" className="flex flex-col gap-y-3">
        <Skeleton className="h-[320px] w-full max-w-[880px]" />
      </div>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      const r = await themaApi.saveSettings({
        private: { enabled, password, visitorMessage: message, b2bOnly: b2b },
      })
      setPassword("")
      setPasswordSet(r.privateSettings.passwordSet)
      toast.success("Preferências salvas.")
    } catch (err) {
      if (err instanceof ThemaError && err.code === "thema_invalid_settings") {
        const fields = err.fields
        setErrors(fields)
        // leva o foco ao primeiro campo com erro
        if (fields.password) {
          passwordRef.current?.focus()
        } else if (fields.visitorMessage) {
          messageRef.current?.focus()
        }
      } else {
        toast.error(errorText(err))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Container className="divide-y p-0 max-w-[880px]">
        <div className="px-6 py-4">
          <Heading level="h2">Acesso à loja</Heading>
          <Text size="small" className="text-ui-fg-subtle mt-1">
            Escolha quem pode ver a loja enquanto você prepara tudo.
          </Text>
        </div>

        <div className="flex flex-col gap-y-5 px-6 py-4">
          <div className="flex items-start gap-x-3">
            <Switch id={ids.sw} checked={enabled} onCheckedChange={setEnabled} />
            <div className="flex flex-col gap-y-1">
              <Label htmlFor={ids.sw} size="small" weight="plus">
                Modo privado
              </Label>
              <Text size="small" className="text-ui-fg-subtle">
                Com o modo privado ligado, os visitantes veem uma página com senha no lugar da loja.
              </Text>
            </div>
          </div>

          <div className="flex flex-col gap-y-2">
            <Label htmlFor={ids.password} size="small" weight="plus">
              Senha de acesso
            </Label>
            <div className="flex gap-x-2">
              <Input
                ref={passwordRef}
                id={ids.password}
                type={shown ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                disabled={!enabled}
                aria-invalid={!!errors.password}
                aria-describedby={`${ids.password}-hint`}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                type="button"
                size="base"
                variant="transparent"
                aria-pressed={shown}
                disabled={!enabled}
                onClick={() => setShown((v) => !v)}
              >
                {shown ? <EyeSlash /> : <Eye />}
                {shown ? "Ocultar senha" : "Mostrar senha"}
              </Button>
            </div>
            <Hint id={`${ids.password}-hint`}>
              {passwordSet
                ? "Já existe uma senha. Deixe em branco para manter. Não use a senha da sua conta."
                : "Não use a mesma senha da sua conta."}
            </Hint>
            {errors.password && <Hint variant="error">{errors.password}</Hint>}
          </div>

          <div className="flex flex-col gap-y-2">
            <Label htmlFor={ids.message} size="small" weight="plus">
              Mensagem para os visitantes
            </Label>
            <Textarea
              ref={messageRef}
              id={ids.message}
              rows={4}
              value={message}
              disabled={!enabled}
              aria-invalid={!!errors.visitorMessage}
              onChange={(e) => setMessage(e.target.value)}
            />
            <div className="txt-compact-xsmall text-ui-fg-muted flex justify-between gap-x-2">
              <span>Aparece na página com senha. É opcional.</span>
              <span>
                {message.length}/{MESSAGE_MAX}
              </span>
            </div>
            {errors.visitorMessage && <Hint variant="error">{errors.visitorMessage}</Hint>}
          </div>

          <div className="flex items-center gap-x-2">
            <Checkbox id={ids.b2b} checked={b2b} disabled={!enabled} onCheckedChange={(v) => setB2b(v === true)} />
            <Label htmlFor={ids.b2b} size="small">
              Liberar só para clientes empresariais (B2B)
            </Label>
          </div>
        </div>

        <div className="flex justify-end px-6 py-4">
          <Button type="submit" isLoading={saving}>
            Salvar
          </Button>
        </div>
      </Container>
    </form>
  )
}
