import { Plus, Trash, XMark } from "@medusajs/icons"
import { Button, Container, IconButton, Input, Label, Switch, Text, clx } from "@medusajs/ui"
import { useState } from "react"
import {
  PHOTO_MAX_BYTES,
  NAME_LIMIT,
  TEXT_LIMIT,
  newProof,
  newTestimonial,
  type Proof,
  type ProofsStore,
  type Testimonial,
  getProofs,
  saveProofs,
  validateProofs,
} from "../../lib/checkout/proofs"
import { useSettingsForm } from "../../lib/shared/use-settings-form"
import {
  FormBar,
  HelpText,
  ImageUpload,
  LoadingSkeleton,
  Section,
  TextField,
  TextareaField,
} from "../shared/fields"

declare const __BACKEND_URL__: string | undefined
const base = typeof __BACKEND_URL__ === "string" ? __BACKEND_URL__ : ""

type Product = { id: string; title: string; thumbnail?: string | null }

/** Busca de produtos da loja para limitar uma prova a alguns itens. */
const searchProducts = async (q: string): Promise<Product[]> => {
  const url = `${base}/admin/products?limit=8&fields=id,title,thumbnail&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { credentials: "include" })
  if (!res.ok) return []
  const data = (await res.json()) as { products?: Product[] }
  return data.products ?? []
}

const Stars = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div role="radiogroup" aria-label="Quantidade de estrelas" className="flex items-center gap-x-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        role="radio"
        aria-checked={n === value}
        aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
        onClick={() => onChange(n)}
        className={clx("text-[22px] leading-none", n <= value ? "text-[#F5B301]" : "text-ui-fg-muted")}
      >
        ★
      </button>
    ))}
    <span className="ml-1 text-small text-ui-fg-subtle">{value}</span>
  </div>
)

const ProductPicker = ({
  selected,
  onChange,
  titles,
  remember,
}: {
  selected: string[]
  onChange: (ids: string[]) => void
  titles: Record<string, string>
  remember: (products: Product[]) => void
}) => {
  const [q, setQ] = useState("")
  const [results, setResults] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)

  const search = async () => {
    setLoading(true)
    try {
      const found = await searchProducts(q.trim())
      remember(found)
      setResults(found)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-3">
      <Label size="small" weight="plus">Produtos</Label>
      <HelpText>
        Escolha os produtos em que esta prova aparece. Sem nenhum produto, ela aparece em todos.
      </HelpText>
      <div className="flex gap-x-2">
        <Input
          placeholder="Buscar produto pelo nome"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") search()
          }}
        />
        <Button variant="secondary" size="small" onClick={search} isLoading={loading}>
          Buscar
        </Button>
      </div>
      {results.length > 0 && (
        <ul className="flex flex-col gap-y-1">
          {results.map((p) => {
            const on = selected.includes(p.id)
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onChange(on ? selected.filter((id) => id !== p.id) : [...selected, p.id])}
                  className={clx(
                    "flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-small",
                    on ? "border-ui-border-interactive bg-ui-bg-interactive-hover" : "border-ui-border-base"
                  )}
                >
                  <span>{p.title}</span>
                  <span className="text-ui-fg-subtle">{on ? "Selecionado" : "Adicionar"}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {selected.length === 0 ? (
        <Text size="small" className="text-ui-fg-subtle">Nenhum produto escolhido: a prova aparece em todos os produtos.</Text>
      ) : (
        <div className="flex flex-wrap gap-2">
          {selected.map((id) => (
            <span key={id} className="bg-ui-bg-subtle flex items-center gap-x-1 rounded-full px-3 py-1 text-small">
              {titles[id] ?? "Produto selecionado"}
              <button type="button" aria-label="Remover produto" onClick={() => onChange(selected.filter((x) => x !== id))}>
                <XMark />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const TestimonialCard = ({
  index,
  value,
  onChange,
  onRemove,
  canRemove,
  errors,
}: {
  index: number
  value: Testimonial
  onChange: (t: Testimonial) => void
  onRemove: () => void
  canRemove: boolean
  errors: { s?: string; n?: string; t?: string }
}) => (
  <div className="flex flex-col gap-y-4 rounded-lg border border-ui-border-base p-4">
    <div className="flex items-center justify-between">
      <Text size="small" weight="plus">Depoimento {index + 1}</Text>
      {canRemove && (
        <IconButton size="small" variant="transparent" onClick={onRemove} aria-label="Remover depoimento">
          <Trash />
        </IconButton>
      )}
    </div>
    <div className="grid gap-4 md:grid-cols-[180px_1fr]">
      <ImageUpload
        label="Foto"
        value={value.photoDataUrl}
        onChange={(v) => onChange({ ...value, photoDataUrl: v })}
        maxBytes={PHOTO_MAX_BYTES}
        hint="Imagem .jpg ou .png, 150 px x 150 px."
      />
      <div className="flex flex-col gap-y-4">
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus">Quantidade de estrelas</Label>
          <Stars value={value.stars} onChange={(v) => onChange({ ...value, stars: v })} />
          {errors.s && <HelpText>{errors.s}</HelpText>}
        </div>
        <TextField
          label="Nome da pessoa"
          value={value.personName}
          onChange={(v) => onChange({ ...value, personName: v })}
          max={NAME_LIMIT}
          error={errors.n}
        />
        <TextareaField
          label="Depoimento"
          value={value.text}
          onChange={(v) => onChange({ ...value, text: v })}
          max={TEXT_LIMIT}
          error={errors.t}
        />
      </div>
    </div>
  </div>
)

export const ProofsEditor = () => {
  const f = useSettingsForm(getProofs, saveProofs, validateProofs, { items: [] } as ProofsStore)
  const [titles, setTitles] = useState<Record<string, string>>({})

  if (!f.loaded) return <LoadingSkeleton />

  const { draft, errors } = f
  const setItems = (items: Proof[]) => f.setDraft({ ...draft, items })
  const updateProof = (i: number, patch: Partial<Proof>) =>
    setItems(draft.items.map((p, idx) => (idx === i ? { ...p, ...patch } : p)))
  const remember = (products: Product[]) =>
    setTitles((t) => ({ ...t, ...Object.fromEntries(products.map((p) => [p.id, p.title])) }))

  return (
    <div className="flex flex-col gap-y-3">
      {draft.items.length === 0 && (
        <Container className="px-6 py-8 text-center">
          <Text className="text-ui-fg-subtle">Nenhuma prova social ainda. Crie a primeira para mostrar depoimentos no checkout.</Text>
        </Container>
      )}

      {draft.items.map((proof, i) => (
        <Section
          key={proof.id}
          title={proof.name.trim() || `Prova social ${i + 1}`}
          action={
            <div className="flex items-center gap-x-4">
              <div className="flex items-center gap-x-2">
                <Switch
                  checked={proof.active}
                  onCheckedChange={(v) => updateProof(i, { active: v })}
                  aria-label="Ativo"
                />
                <Label size="small">{proof.active ? "Ativo" : "Inativo"}</Label>
              </div>
              <IconButton
                size="small"
                variant="transparent"
                aria-label="Excluir prova social"
                onClick={() => setItems(draft.items.filter((_, idx) => idx !== i))}
              >
                <Trash />
              </IconButton>
            </div>
          }
        >
          <TextField
            label="Nome da prova social (interno)"
            value={proof.name}
            onChange={(v) => updateProof(i, { name: v })}
            error={errors[`p${i}`]}
          />

          {proof.testimonials.map((t, j) => (
            <TestimonialCard
              key={t.id}
              index={j}
              value={t}
              canRemove={proof.testimonials.length > 1}
              onRemove={() => updateProof(i, { testimonials: proof.testimonials.filter((_, idx) => idx !== j) })}
              onChange={(next) =>
                updateProof(i, { testimonials: proof.testimonials.map((x, idx) => (idx === j ? next : x)) })
              }
              errors={{ s: errors[`s${i}-${j}`], n: errors[`n${i}-${j}`], t: errors[`t${i}-${j}`] }}
            />
          ))}

          <div>
            <Button
              variant="secondary"
              size="small"
              onClick={() => updateProof(i, { testimonials: [...proof.testimonials, newTestimonial()] })}
            >
              <Plus /> Adicionar depoimento
            </Button>
          </div>

          <ProductPicker
            selected={proof.productIds}
            titles={titles}
            remember={remember}
            onChange={(ids) => updateProof(i, { productIds: ids })}
          />
        </Section>
      ))}

      <Button variant="secondary" onClick={() => setItems([...draft.items, newProof()])}>
        <Plus /> Nova prova social
      </Button>

      <FormBar
        dirty={f.dirty}
        saving={f.saving}
        hasErrors={f.hasErrors}
        onCancel={f.cancel}
        onSave={f.doSave}
      />
    </div>
  )
}
