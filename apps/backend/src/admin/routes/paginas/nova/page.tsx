import { ArrowLeft } from "@medusajs/icons"
import { Button, Container, Heading, IconButton, Input, Label, RadioGroup, Select, Text, Textarea, toast } from "@medusajs/ui"
import { useId, useState } from "react"
import { useNavigate } from "react-router-dom"
import { RichTextMini } from "../../../components/shared/fields"
import { errorText, themaApi, type PageInput } from "../../../lib/thema/api"

const TITLE_MAX = 70
const DESCRIPTION_MAX = 160

const EMPTY: PageInput = {
  title: "",
  handle: "",
  visibility: "visible",
  content: "",
  meta_title: "",
  meta_description: "",
  publish_at: null,
  template: "default",
}

/** Endereço a partir do texto: sem acentos, minúsculo e com hífens no lugar dos espaços. */
const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

/** Data em ISO para o campo de data e hora do navegador (horário local, sem fuso). */
const toLocalInput = (iso: string | null) => {
  if (!iso) {
    return ""
  }
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Tela cheia para criar uma página: título, conteúdo, busca e visibilidade. */
const AddPagePage = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState<PageInput>(EMPTY)
  // Enquanto o endereço não foi mexido à mão, ele acompanha o título.
  const [handleEdited, setHandleEdited] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const ids = {
    title: useId(),
    metaTitle: useId(),
    metaDescription: useId(),
    handle: useId(),
    visible: useId(),
    hidden: useId(),
    publishAt: useId(),
    template: useId(),
  }

  const changeTitle = (title: string) => {
    setTitleError(null)
    setForm({ ...form, title, handle: handleEdited ? form.handle : slugify(title) })
  }

  const changeHandle = (value: string) => {
    setHandleEdited(true)
    setForm({ ...form, handle: value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") })
  }

  const save = async () => {
    const title = form.title.trim()
    if (!title) {
      setTitleError("Informe um título.")
      return
    }
    const handle = slugify(form.handle)
    if (!handle) {
      toast.error("Informe um endereço para a página.")
      return
    }
    setSaving(true)
    try {
      await themaApi.createPage({ ...form, title, handle })
      toast.success("Página criada.")
      navigate("/paginas")
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-3">
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex items-center gap-x-3">
          <IconButton size="small" variant="transparent" aria-label="Voltar para páginas" onClick={() => navigate("/paginas")}>
            <ArrowLeft />
          </IconButton>
          <Heading level="h1">Adicionar página</Heading>
        </div>
        <div className="flex items-center gap-x-2">
          <Button size="small" variant="secondary" onClick={() => navigate("/paginas")}>
            Cancelar
          </Button>
          <Button size="small" isLoading={saving} disabled={saving} onClick={save}>
            Salvar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-y-3">
          <Container className="flex flex-col gap-y-6 p-6">
            <div className="flex flex-col gap-y-2">
              <Label htmlFor={ids.title} weight="plus">Título</Label>
              <Input
                id={ids.title}
                placeholder="Ex.: sobre nós, tabela de medidas, perguntas frequentes"
                value={form.title}
                aria-invalid={titleError !== null}
                onChange={(e) => changeTitle(e.target.value)}
              />
              {titleError && <Text size="small" className="text-ui-fg-error">{titleError}</Text>}
            </div>
            <RichTextMini
              label="Conteúdo"
              value={form.content}
              onChange={(content) => setForm({ ...form, content })}
            />
          </Container>

          <Container className="flex flex-col gap-y-6 p-6">
            <div className="flex flex-col gap-y-1">
              <Heading level="h2">Listagem em buscadores</Heading>
              <Text size="small" className="text-ui-fg-subtle">
                Como a página aparece no Google e em outros buscadores.
              </Text>
            </div>
            <div className="flex flex-col gap-y-2">
              <Label htmlFor={ids.metaTitle} weight="plus">Título da página</Label>
              <Input
                id={ids.metaTitle}
                value={form.meta_title}
                maxLength={TITLE_MAX}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
              />
              <Text size="small" className="text-ui-fg-subtle">
                {form.meta_title.length} de {TITLE_MAX} caracteres usados
              </Text>
            </div>
            <div className="flex flex-col gap-y-2">
              <Label htmlFor={ids.metaDescription} weight="plus">Descrição</Label>
              <Textarea
                id={ids.metaDescription}
                rows={3}
                value={form.meta_description}
                maxLength={DESCRIPTION_MAX}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
              />
              <Text size="small" className="text-ui-fg-subtle">
                {form.meta_description.length} de {DESCRIPTION_MAX} caracteres usados
              </Text>
            </div>
            <div className="flex flex-col gap-y-2">
              <Label htmlFor={ids.handle} weight="plus">Endereço (URL)</Label>
              <Input id={ids.handle} value={form.handle} onChange={(e) => changeHandle(e.target.value)} />
              <Text size="small" className="text-ui-fg-subtle">/{form.handle || "endereco-da-pagina"}</Text>
            </div>
          </Container>
        </div>

        <div className="flex flex-col gap-y-3 self-start">
          <Container className="flex flex-col gap-y-4 p-6">
            <Heading level="h2">Visibilidade</Heading>
            <RadioGroup
              value={form.visibility}
              onValueChange={(value) => setForm({ ...form, visibility: value as PageInput["visibility"] })}
              className="flex flex-col gap-y-3"
            >
              <div className="flex items-center gap-x-2">
                <RadioGroup.Item id={ids.visible} value="visible" />
                <Label htmlFor={ids.visible}>Visível</Label>
              </div>
              <div className="flex items-center gap-x-2">
                <RadioGroup.Item id={ids.hidden} value="hidden" />
                <Label htmlFor={ids.hidden}>Oculta</Label>
              </div>
            </RadioGroup>
            {form.visibility === "visible" && (
              <div className="flex flex-col gap-y-2">
                <Label htmlFor={ids.publishAt} weight="plus">Visível a partir de</Label>
                <Input
                  id={ids.publishAt}
                  type="datetime-local"
                  value={toLocalInput(form.publish_at)}
                  onChange={(e) =>
                    setForm({ ...form, publish_at: e.target.value ? new Date(e.target.value).toISOString() : null })
                  }
                />
                <Text size="small" className="text-ui-fg-subtle">Vazio: a página aparece desde já.</Text>
              </div>
            )}
          </Container>

          <Container className="flex flex-col gap-y-4 p-6">
            <Heading level="h2">Modelo</Heading>
            <div className="flex flex-col gap-y-2">
              <Label htmlFor={ids.template} weight="plus">Modelo da página</Label>
              <Select value={form.template}>
                <Select.Trigger id={ids.template}>
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="default">Página padrão</Select.Item>
                </Select.Content>
              </Select>
            </div>
          </Container>
        </div>
      </div>
    </div>
  )
}

export const handle = {
  breadcrumb: () => "Adicionar página",
}

export default AddPagePage
