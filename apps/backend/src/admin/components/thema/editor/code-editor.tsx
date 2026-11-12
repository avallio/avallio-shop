import { Button, Container, Heading, Text, Textarea, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import type { ThemeContent } from "../../../../lib/thema/types"
import { validateContent } from "../../../../lib/thema/validate"
import { ThemaError, errorText, themaApi } from "../../../lib/thema/api"
import { downloadThemeJson, downloadThemeZip } from "../../../lib/thema/zip"
import { ThreeWayPrompt } from "./dialogs"

const pretty = (c: ThemeContent) => JSON.stringify(c, null, 2)

type Tab = "json" | "css"

/**
 * Editor do código do tema. Duas abas sobre o mesmo conteúdo: o JSON inteiro e, com mais espaço,
 * o CSS da loja (settings.customCss). Valida antes de gravar, com a mesma regra do editor visual.
 */
export const CodeEditor = ({
  themeId,
  themeName,
  initialContent,
}: {
  themeId: string
  themeName: string
  initialContent: ThemeContent
}) => {
  const [text, setText] = useState(() => pretty(initialContent))
  const [saved, setSaved] = useState(() => pretty(initialContent))
  const [baseVersion, setBaseVersion] = useState(initialContent.version)
  const [tab, setTab] = useState<Tab>("json")
  const [css, setCss] = useState(() => String(initialContent.settings.customCss ?? ""))
  const [errors, setErrors] = useState<string[]>([])
  const [ok, setOk] = useState(false)
  const [conflict, setConflict] = useState(false)
  const [saving, setSaving] = useState(false)
  const dirty = text !== saved

  useEffect(() => {
    if (!dirty) {
      return
    }
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const parse = (): unknown | null => {
    try {
      return JSON.parse(text)
    } catch (e) {
      setErrors([`JSON inválido: ${e instanceof Error ? e.message : "não foi possível ler"}`])
      return null
    }
  }

  /** Lê o JSON e valida. Devolve o conteúdo ou mostra os erros. */
  const check = (): ThemeContent | null => {
    setOk(false)
    const parsed = parse()
    if (parsed === null) {
      return null
    }
    const r = validateContent(parsed)
    if (!r.ok) {
      setErrors(r.errors.slice(0, 20))
      return null
    }
    setErrors([])
    setOk(true)
    return r.content
  }

  /** A aba de CSS edita settings.customCss dentro do JSON. Só abre se o JSON estiver legível. */
  const switchTab = (next: Tab) => {
    if (next === tab) {
      return
    }
    if (next === "css") {
      const parsed = parse() as { settings?: Record<string, unknown> } | null
      if (parsed === null) {
        toast.error("Corrija o JSON antes de abrir a aba de CSS.")
        return
      }
      setCss(typeof parsed.settings?.customCss === "string" ? parsed.settings.customCss : "")
    }
    setTab(next)
  }

  const changeCss = (value: string) => {
    setCss(value)
    setOk(false)
    const parsed = parse() as { settings?: Record<string, unknown> } | null
    if (parsed === null) {
      return
    }
    parsed.settings = { ...(parsed.settings ?? {}), customCss: value }
    setText(JSON.stringify(parsed, null, 2))
  }

  const save = async (force = false) => {
    const content = check()
    if (!content) {
      return
    }
    setSaving(true)
    try {
      const r = await themaApi.saveContent(themeId, baseVersion, content, force)
      const next = pretty(r.content)
      setText(next)
      setSaved(next)
      setCss(String(r.content.settings.customCss ?? ""))
      setBaseVersion(r.version)
      setConflict(false)
      toast.success("Código salvo.")
    } catch (e) {
      if (e instanceof ThemaError && e.code === "thema_conflict") {
        setConflict(true)
      } else if (e instanceof ThemaError && e.code === "thema_invalid_content") {
        setErrors(e.message.split(" | "))
      } else {
        toast.error(errorText(e))
      }
    } finally {
      setSaving(false)
    }
  }

  const exportAs = (format: "zip" | "json") => {
    const content = check()
    if (!content) {
      toast.error("Corrija os erros antes de exportar.")
      return
    }
    if (format === "zip") {
      downloadThemeZip(themeName, null, content)
    } else {
      downloadThemeJson(themeName, null, content)
    }
  }

  const tabClass = (t: Tab) =>
    `txt-compact-small-plus rounded-md px-3 py-1.5 outline-none focus-visible:shadow-borders-focus ${
      tab === t ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest" : "text-ui-fg-subtle hover:bg-ui-bg-subtle-hover"
    }`

  return (
    <div className="flex h-[calc(100vh-110px)] min-h-[560px] flex-col gap-y-3">
      <Container className="flex flex-wrap items-center gap-2 px-4 py-3">
        <Heading level="h1" className="mr-auto">
          Editar código: {themeName}
        </Heading>
        <div role="tablist" aria-label="Parte do código" className="bg-ui-bg-subtle flex gap-x-1 rounded-lg p-1">
          <button type="button" role="tab" aria-selected={tab === "json"} className={tabClass("json")} onClick={() => switchTab("json")}>
            theme.json
          </button>
          <button type="button" role="tab" aria-selected={tab === "css"} className={tabClass("css")} onClick={() => switchTab("css")}>
            CSS da loja
          </button>
        </div>
        <Button size="small" variant="secondary" asChild>
          <Link to={`/thema/temas/${themeId}/editor`}>Voltar ao editor</Link>
        </Button>
        <Button size="small" variant="secondary" onClick={() => exportAs("zip")}>
          Exportar zip
        </Button>
        <Button size="small" variant="secondary" onClick={() => exportAs("json")}>
          Exportar JSON
        </Button>
        <Button size="small" variant="secondary" onClick={() => check()}>
          Validar
        </Button>
        <Button size="small" isLoading={saving} disabled={!dirty} onClick={() => save()}>
          Salvar
        </Button>
      </Container>

      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <Container className="flex min-h-0 flex-1 flex-col p-2">
          {tab === "json" ? (
            <>
              <label htmlFor="thema-code" className="sr-only">
                Conteúdo do tema em JSON
              </label>
              <Textarea
                id="thema-code"
                value={text}
                spellCheck={false}
                aria-describedby="thema-code-status"
                className="min-h-0 flex-1 resize-none font-mono"
                onChange={(e) => {
                  setText(e.target.value)
                  setOk(false)
                }}
              />
            </>
          ) : (
            <>
              <label htmlFor="thema-css" className="sr-only">
                CSS da loja
              </label>
              <Textarea
                id="thema-css"
                value={css}
                spellCheck={false}
                maxLength={5000}
                placeholder={"/* Vale para a loja inteira. Exemplo: */\nh1 { letter-spacing: -0.02em; }"}
                aria-describedby="thema-code-status"
                className="min-h-0 flex-1 resize-none font-mono"
                onChange={(e) => changeCss(e.target.value)}
              />
            </>
          )}
        </Container>
        <Container aria-label="Resultado da validação" className="flex max-h-[40%] flex-col gap-y-2 overflow-y-auto p-4 lg:max-h-none lg:w-[320px]">
          <Text id="thema-code-status" size="small" role="status">
            {errors.length
              ? `${errors.length} problema${errors.length > 1 ? "s" : ""} encontrado${errors.length > 1 ? "s" : ""}:`
              : ok
                ? "Tudo certo: o conteúdo é válido."
                : dirty
                  ? "Há alterações não salvas."
                  : "Sem alterações."}
          </Text>
          {errors.length ? (
            <ul className="txt-compact-small text-ui-fg-error flex list-disc flex-col gap-y-1 pl-4">
              {errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          ) : null}
          {tab === "json" ? (
            <Text size="xsmall" className="text-ui-fg-muted">
              O campo "version" é controlado pelo servidor. Você pode editar seções, blocos, configurações, esquemas de
              cores e textos padrão. Para um trecho de HTML seu, adicione uma seção do tipo "custom-html".
            </Text>
          ) : (
            <Text size="xsmall" className="text-ui-fg-muted">
              Este CSS entra na loja inteira ({css.length}/5000). Use as classes da vitrine ou os ids das seções
              (#sec-&lt;id&gt;). Cada seção também tem o próprio campo "CSS personalizado" no editor visual.
            </Text>
          )}
        </Container>
      </div>

      <ThreeWayPrompt
        open={conflict}
        onOpenChange={setConflict}
        title="Este tema foi alterado em outra janela"
        description="Uma versão mais nova foi gravada enquanto você editava. Recarregue para ver a versão gravada (o que está aqui será perdido) ou salve mesmo assim, substituindo a outra."
        actions={[
          { label: "Cancelar", onClick: () => setConflict(false) },
          { label: "Recarregar", onClick: () => window.location.reload() },
          { label: "Salvar mesmo assim", variant: "danger", loading: saving, onClick: () => void save(true) },
        ]}
      />
    </div>
  )
}
