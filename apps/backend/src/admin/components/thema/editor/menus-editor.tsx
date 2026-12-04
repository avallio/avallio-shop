import { Button, Heading, Input, Text, toast } from "@medusajs/ui"
import { useState } from "react"
import { Link } from "react-router-dom"
import { LINK_SUGGESTIONS } from "../../../../lib/thema/templates"
import type { Menu, MenuItem, ThemeContent } from "../../../../lib/thema/types"
import { ThemaError, errorText, themaApi } from "../../../lib/thema/api"

const newId = () => Math.random().toString(36).slice(2, 10)

/** Menus do tema: cada menu tem um nome e as páginas que aparecem nele. O rodapé escolhe quais menus mostrar. */
export const MenusEditor = ({
  themeId,
  themeName,
  initialContent,
}: {
  themeId: string
  themeName: string
  initialContent: ThemeContent
}) => {
  const [menus, setMenus] = useState<Menu[]>(initialContent.menus ?? [])
  const [selectedId, setSelectedId] = useState<string | null>(menus[0]?.id ?? null)
  const [baseVersion, setBaseVersion] = useState(initialContent.version)
  const [savedJson, setSavedJson] = useState(JSON.stringify(initialContent.menus ?? []))
  const [saving, setSaving] = useState(false)
  const dirty = JSON.stringify(menus) !== savedJson
  const selected = menus.find((m) => m.id === selectedId) ?? null

  const update = (fn: (list: Menu[]) => Menu[]) => setMenus((list) => fn(list))
  const updateMenu = (id: string, patch: Partial<Menu>) =>
    update((list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const addMenu = () => {
    const menu: Menu = { id: newId(), name: "Novo menu", items: [] }
    update((list) => [...list, menu])
    setSelectedId(menu.id)
  }

  const removeMenu = (id: string) => {
    const rest = menus.filter((m) => m.id !== id)
    update(() => rest)
    setSelectedId(rest[0]?.id ?? null)
  }

  const addItem = (menuId: string) => {
    const item: MenuItem = { id: newId(), label: "Nova página", link: "/" }
    update((list) => list.map((m) => (m.id === menuId ? { ...m, items: [...m.items, item] } : m)))
  }

  const updateItem = (menuId: string, itemId: string, patch: Partial<MenuItem>) =>
    update((list) =>
      list.map((m) =>
        m.id === menuId ? { ...m, items: m.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) } : m
      )
    )

  const removeItem = (menuId: string, itemId: string) =>
    update((list) =>
      list.map((m) => (m.id === menuId ? { ...m, items: m.items.filter((i) => i.id !== itemId) } : m))
    )

  const moveItem = (menuId: string, index: number, dir: -1 | 1) =>
    update((list) =>
      list.map((m) => {
        if (m.id !== menuId) return m
        const target = index + dir
        if (target < 0 || target >= m.items.length) return m
        const items = [...m.items]
        ;[items[index], items[target]] = [items[target], items[index]]
        return { ...m, items }
      })
    )

  const save = async () => {
    setSaving(true)
    try {
      const r = await themaApi.saveContent(themeId, baseVersion, { ...initialContent, menus }, false)
      setBaseVersion(r.version)
      setSavedJson(JSON.stringify(r.content.menus ?? []))
      toast.success("Menus salvos.")
    } catch (e) {
      if (e instanceof ThemaError && e.code === "thema_conflict") {
        toast.error("Este tema foi alterado em outra janela. Recarregue a página antes de salvar.")
      } else {
        toast.error(errorText(e))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Heading level="h2">Menus</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Crie um menu (ex.: Institucional) e escolha as páginas dele. No rodapé do tema, você escolhe quais menus mostrar.
          </Text>
          <Text size="small" className="text-ui-fg-subtle">
            Tema: {themeName}
          </Text>
        </div>
        <div className="flex gap-2">
          <Link to={`/temas/${themeId}/editor`}>
            <Button variant="secondary" size="small">
              Voltar ao editor
            </Button>
          </Link>
          <Button size="small" disabled={!dirty} isLoading={saving} onClick={save}>
            Salvar
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="flex flex-col gap-2">
          {menus.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`rounded-md border px-3 py-2 text-left ${m.id === selectedId ? "border-ui-border-interactive" : "border-ui-border-base"}`}
            >
              <span className="txt-compact-small-plus">{m.name || "Sem nome"}</span>
              <span className="txt-small text-ui-fg-subtle block">{m.items.length} página(s)</span>
            </button>
          ))}
          <Button variant="secondary" size="small" onClick={addMenu}>
            Novo menu
          </Button>
        </div>

        {selected ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-3">
              <div className="flex flex-1 flex-col gap-1">
                <Text size="small" weight="plus">
                  Nome do menu
                </Text>
                <Input
                  value={selected.name}
                  maxLength={40}
                  onChange={(e) => updateMenu(selected.id, { name: e.target.value })}
                />
              </div>
              <Button variant="danger" size="small" onClick={() => removeMenu(selected.id)}>
                Excluir menu
              </Button>
            </div>

            <datalist id="menu-link-suggestions">
              {LINK_SUGGESTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </datalist>

            <div className="flex flex-col gap-3">
              {selected.items.map((item, index) => (
                <div key={item.id} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <Input
                    aria-label="Texto da página"
                    placeholder="Texto"
                    maxLength={60}
                    value={item.label}
                    onChange={(e) => updateItem(selected.id, item.id, { label: e.target.value })}
                  />
                  <Input
                    aria-label="Link da página"
                    placeholder="/caminho ou https://"
                    list="menu-link-suggestions"
                    value={item.link}
                    onChange={(e) => updateItem(selected.id, item.id, { link: e.target.value })}
                  />
                  <div className="flex gap-1">
                    <Button size="small" variant="secondary" onClick={() => moveItem(selected.id, index, -1)} disabled={index === 0}>
                      ↑
                    </Button>
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => moveItem(selected.id, index, 1)}
                      disabled={index === selected.items.length - 1}
                    >
                      ↓
                    </Button>
                    <Button size="small" variant="danger" onClick={() => removeItem(selected.id, item.id)}>
                      Remover
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Button variant="secondary" size="small" onClick={() => addItem(selected.id)} disabled={selected.items.length >= 30}>
                Adicionar página
              </Button>
            </div>
          </div>
        ) : (
          <Text className="text-ui-fg-subtle">Crie um menu para começar.</Text>
        )}
      </div>
    </div>
  )
}
