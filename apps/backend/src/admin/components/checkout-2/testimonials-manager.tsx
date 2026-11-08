import {
  ArrowDownMini,
  ArrowUpMini,
  BadgeCheck,
  Heart,
  LockClosedSolid,
  PencilSquare,
  ShieldCheck,
  Star,
  Trash,
  TruckFast,
} from "@medusajs/icons"
import { Button, IconButton, Text, clx, usePrompt } from "@medusajs/ui"
import { useState } from "react"
import {
  ICON_LABELS,
  TESTIMONIES_DEFAULTS,
  TESTIMONIES_KEY,
  TESTIMONY_LIMITS,
  validateTestimony,
  type IconKey,
  type TestimoniesStore,
  type Testimony,
} from "../../lib/checkout-2/testimonies"
import { newId, usePersisted } from "../../lib/checkout-2/use-persisted"
import {
  CheckboxField,
  HelpText,
  LoadingSkeleton,
  Section,
  SelectField,
  TextField,
  TextareaField,
} from "./fields"
import { EditorColumn } from "./page-layout"

const ICONS: Record<IconKey, typeof ShieldCheck> = {
  shield: ShieldCheck,
  truck: TruckFast,
  star: Star,
  heart: Heart,
  lock: LockClosedSolid,
  badge: BadgeCheck,
}

const iconOptions = (Object.keys(ICON_LABELS) as IconKey[]).map((k) => ({
  value: k,
  label: ICON_LABELS[k],
}))

const EMPTY: Testimony = {
  id: "",
  icon: "shield",
  title: "",
  text: "",
  active: true,
}

export const TestimonialsManager = () => {
  const [store, update] = usePersisted<TestimoniesStore>(
    TESTIMONIES_KEY,
    TESTIMONIES_DEFAULTS
  )
  const [form, setForm] = useState<Testimony | null>(null)
  const [touched, setTouched] = useState(false)
  const prompt = usePrompt()

  if (!store) {
    return <LoadingSkeleton />
  }

  const errors = form && touched ? validateTestimony(form) : {}
  const open = (t: Testimony) => {
    setForm(t)
    setTouched(false)
  }
  const save = () => {
    if (!form) {
      return
    }
    setTouched(true)
    if (Object.keys(validateTestimony(form)).length) {
      return
    }
    const clean = { ...form, title: form.title.trim(), text: form.text.trim() }
    update((s) => ({
      items: clean.id
        ? s.items.map((i) => (i.id === clean.id ? clean : i))
        : [...s.items, { ...clean, id: newId() }],
    }))
    setForm(null)
  }
  const move = (idx: number, dir: -1 | 1) =>
    update((s) => {
      const items = [...s.items]
      const j = idx + dir
      if (j < 0 || j >= items.length) {
        return s
      }
      ;[items[idx], items[j]] = [items[j], items[idx]]
      return { items }
    })
  const remove = async (t: Testimony) => {
    const confirmed = await prompt({
      title: `Excluir "${t.title}"?`,
      description: "Esta prova social deixa de aparecer no checkout.",
      confirmText: "Excluir",
      cancelText: "Voltar",
    })
    if (confirmed) {
      update((s) => ({ items: s.items.filter((i) => i.id !== t.id) }))
    }
  }
  const full = store.items.length >= TESTIMONY_LIMITS.items

  return (
    <EditorColumn>
      <Section
        title="Provas sociais"
        action={
          !form && (
            <Button
              size="small"
              variant="secondary"
              disabled={full}
              onClick={() => open(EMPTY)}
            >
              Nova prova social
            </Button>
          )
        }
      >
        {full && (
          <HelpText>
            Limite de {TESTIMONY_LIMITS.items} provas sociais atingido.
          </HelpText>
        )}
        {store.items.length === 0 && !form && (
          <HelpText>Nenhuma prova social cadastrada.</HelpText>
        )}
        {store.items.length > 0 && (
          <ul className="flex flex-col gap-y-2">
            {store.items.map((t, idx) => {
              const Icon = ICONS[t.icon]
              return (
                <li
                  key={t.id}
                  className={clx(
                    "shadow-elevation-card-rest bg-ui-bg-component flex flex-wrap items-center gap-3 rounded-md p-3",
                    !t.active && "opacity-60"
                  )}
                >
                  <span className="text-ui-fg-subtle shrink-0">
                    <Icon />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Text size="small" weight="plus" leading="compact">
                      {t.title}
                      {!t.active && (
                        <span className="text-ui-fg-muted font-normal">
                          {" "}
                          (inativa)
                        </span>
                      )}
                    </Text>
                    <Text size="small" className="text-ui-fg-subtle">
                      {t.text}
                    </Text>
                  </div>
                  <div className="flex items-center gap-x-1">
                    <IconButton
                      size="small"
                      variant="transparent"
                      aria-label={`Subir ${t.title}`}
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                    >
                      <ArrowUpMini />
                    </IconButton>
                    <IconButton
                      size="small"
                      variant="transparent"
                      aria-label={`Descer ${t.title}`}
                      disabled={idx === store.items.length - 1}
                      onClick={() => move(idx, 1)}
                    >
                      <ArrowDownMini />
                    </IconButton>
                    <IconButton
                      size="small"
                      variant="transparent"
                      aria-label={`Editar ${t.title}`}
                      onClick={() => open(t)}
                    >
                      <PencilSquare />
                    </IconButton>
                    <IconButton
                      size="small"
                      variant="transparent"
                      aria-label={`Excluir ${t.title}`}
                      onClick={() => remove(t)}
                    >
                      <Trash />
                    </IconButton>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      {form && (
        <Section title={form.id ? "Editar prova social" : "Nova prova social"}>
          <TextField
            label="Título"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
            max={TESTIMONY_LIMITS.title}
            error={errors.title}
          />
          <TextareaField
            label="Texto"
            value={form.text}
            onChange={(v) => setForm({ ...form, text: v })}
            max={TESTIMONY_LIMITS.text}
            error={errors.text}
          />
          <SelectField
            label="Ícone"
            value={form.icon}
            options={iconOptions}
            onChange={(v) => setForm({ ...form, icon: v })}
          />
          <CheckboxField
            label="Exibir no checkout"
            checked={form.active}
            onChange={(v) => setForm({ ...form, active: v })}
          />
          <div className="flex justify-end gap-x-2">
            <Button
              size="small"
              variant="secondary"
              onClick={() => setForm(null)}
            >
              Cancelar
            </Button>
            <Button size="small" onClick={save}>
              Salvar
            </Button>
          </div>
        </Section>
      )}
    </EditorColumn>
  )
}
