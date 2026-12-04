import { defineWidgetConfig } from "@medusajs/admin-sdk"
import Avallio from "@medusajs/js-sdk"
import { AdminCollection } from "@medusajs/framework/types"
import { ArrowDownTray, ArrowUpTray, EllipsisHorizontal, Funnel, Trash } from "@medusajs/icons"
import { Button, Checkbox, DropdownMenu, IconButton, Select, Text, toast, usePrompt } from "@medusajs/ui"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

declare const __BACKEND_URL__: string | undefined

const sdk = new Avallio({
  baseUrl: __BACKEND_URL__ || "/",
  auth: { type: "session" },
})

const NO_COLLECTION = "__none__"
const CHECKBOX_ATTR = "data-selecao-produto"
const COLUMN_ATTR = "data-selecao-coluna"
const HEADER_ATTR = "data-selecao-todos"
const HOST_ATTR = "data-selecao-topo"
const FILTER_ATTR = "data-selecao-filtrar"
const MENU_ATTR = "data-selecao-menu"

type Item = { id: string; title: string }
type PageState = "none" | "some" | "all"
type TrashItem = { id: string; title: string | null; handle: string | null }

// Caixas na tabela de produtos

const pageBoxes = () => [...document.querySelectorAll<HTMLInputElement>(`input[${CHECKBOX_ATTR}]`)]

const pageIds = () => pageBoxes().map((box) => box.dataset.id ?? "")

/** Marca as caixas das linhas da página e a do cabeçalho de acordo com a seleção. Devolve o estado da página. */
const syncBoxes = (selected: Set<string>): PageState => {
  const boxes = pageBoxes()
  boxes.forEach((box) => {
    box.checked = selected.has(box.dataset.id ?? "")
  })
  const count = boxes.filter((box) => selected.has(box.dataset.id ?? "")).length
  document.querySelectorAll<HTMLInputElement>(`input[${HEADER_ATTR}]`).forEach((box) => {
    box.checked = boxes.length > 0 && count === boxes.length
    box.indeterminate = count > 0 && count < boxes.length
  })
  if (count === 0) return "none"
  return count === boxes.length ? "all" : "some"
}

// Exportação CSV

const STATUS_LABEL: Record<string, string> = {
  published: "Publicado",
  draft: "Rascunho",
  proposed: "Proposto",
  rejected: "Rejeitado",
}

const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`

/**
 * Seleção na lista de produtos: uma barra acima da tabela com a caixa da página, as ações em massa
 * (rascunho, editar, exportar e excluir) e uma caixa na frente de cada produto. As caixas são colocadas
 * na tabela nativa, casando cada linha pelo título do produto.
 */
const ProductSelecaoWidget = () => {
  // Estado

  const [catalog, setCatalog] = useState<Item[]>([])
  const [collections, setCollections] = useState<AdminCollection[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [collectionChoice, setCollectionChoice] = useState(NO_COLLECTION)
  const [busy, setBusy] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [pageState, setPageState] = useState<PageState>("none")
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [filterHost, setFilterHost] = useState<HTMLElement | null>(null)
  const [menuHost, setMenuHost] = useState<HTMLElement | null>(null)
  const [createHost, setCreateHost] = useState<HTMLElement | null>(null)
  // Botão Criar original da tabela; o "Adicionar produto" novo clica nele.
  const createRef = useRef<HTMLElement | null>(null)
  // Botões Importar e Exportar originais da tabela; o menu "..." clica neles.
  const importRef = useRef<HTMLElement | null>(null)
  const exportRef = useRef<HTMLElement | null>(null)
  // Botão "Adicionar filtro" original da tabela; o "Filtrar" novo abre esse mesmo menu.
  const addFilterRef = useRef<HTMLElement | null>(null)
  const [trashOpen, setTrashOpen] = useState(false)
  const [trash, setTrash] = useState<TrashItem[]>([])
  const prompt = usePrompt()

  // Mantém a versão mais recente das funções para os listeners das caixas (que são criados fora do React).
  const toggleRef = useRef<(id: string) => void>(() => {})
  toggleRef.current = (id: string) =>
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  // Função de "selecionar todos" atual, chamada pela caixa do cabeçalho.
  const selectAllRef = useRef<() => void>(() => {})

  // Logo abaixo do título "Produtos", acima dos filtros e da tabela. A ordem dos botões do cabeçalho
  // fica Exportar, Criar, Importar, e a Lixeira entra por último.

  useEffect(() => {
    let node: HTMLElement | null = null
    let filterNode: HTMLElement | null = null
    let hiddenFilter: HTMLElement | null = null
    let sortNode: HTMLElement | null = null
    let forwardToFilter: ((e: Event) => void) | null = null
    let toolbarNode: HTMLElement | null = null
    let toolbarStyle: string | null = null
    let menuNode: HTMLElement | null = null
    let createNode: HTMLElement | null = null
    let hiddenLinks: HTMLElement[] = []
    let sortStyle: string | null = null
    let hiddenIcon: SVGSVGElement | null = null
    const attach = () => {
      // Acha o botão Criar pelo texto e usa o grupo de botões dele como o cabeçalho de ações.
      const create = [...document.querySelectorAll<HTMLElement>("a")].find((a) => a.textContent?.trim() === "Criar")
      const actions = create?.parentElement
      const importar = actions
        ? [...actions.children].find((el): el is HTMLElement => el.textContent?.trim() === "Importar")
        : undefined
      const exportar = actions
        ? [...actions.children].find((el): el is HTMLElement => el.textContent?.trim() === "Exportar")
        : undefined
      const header = actions?.parentElement
      // A linha de filtros da tabela, onde ficam os botões de ação (à esquerda de "Adicionar filtro").
      const addFilter = [...document.querySelectorAll<HTMLElement>("button")].find(
        (b) => b.textContent?.trim() === "Adicionar filtro"
      )
      const toolbar = addFilter?.parentElement
      // A tabela tem duas partes: à esquerda (leftRow), com os filtros; à direita, busca e ordenação.
      const leftRow = toolbar?.parentElement
      const sortButton = leftRow?.nextElementSibling?.lastElementChild as HTMLElement | null | undefined
      if (!create || !actions || !importar || !header || !toolbar || !leftRow || !addFilter || !sortButton) return false

      node = document.createElement("div")
      node.setAttribute(HOST_ATTR, "")
      setHost(node)

      if (create.nextElementSibling !== importar) actions.insertBefore(create, importar)
      // A seleção e os botões de ação entram no início da parte esquerda, antes dos filtros.
      leftRow.insertBefore(actions, leftRow.firstChild)
      leftRow.insertBefore(node, actions)
      toolbarNode = leftRow
      toolbarStyle = leftRow.getAttribute("style")
      Object.assign(leftRow.style, { display: "flex", alignItems: "center", gap: "8px" })

      // O "Filtrar" fica dentro do botão de ordenação, ao lado do ícone. Clicar nele abre o menu de
      // filtros. O "Adicionar filtro" original continua na página, invisível, para ancorar o menu.
      hiddenFilter = addFilter
      addFilterRef.current = addFilter
      Object.assign(addFilter.style, { position: "absolute", opacity: "0", pointerEvents: "none", width: "1px", height: "1px" })
      forwardToFilter = (e: Event) => {
        e.preventDefault()
        e.stopPropagation()
        addFilter.click()
      }
      sortNode = sortButton
      sortButton.addEventListener("click", forwardToFilter, true)
      // O botão fica só com o ícone de funil e o texto "Filtrar": o ícone de ordenação some.
      hiddenIcon = sortButton.querySelector("svg")
      if (hiddenIcon) hiddenIcon.style.display = "none"
      filterNode = document.createElement("span")
      filterNode.setAttribute(FILTER_ATTR, "")
      sortButton.appendChild(filterNode)
      setFilterHost(filterNode)
      sortStyle = sortButton.getAttribute("style")
      Object.assign(sortButton.style, { width: "auto", paddingRight: "8px" })

      // Importar e Exportar saem da linha e ficam no menu "..." ao lado do Filtrar.
      importRef.current = importar
      // O Criar original fica oculto e o "Adicionar produto" entra no lugar dele.
      createRef.current = create
      createNode = document.createElement("div")
      actions.insertBefore(createNode, create)
      setCreateHost(createNode)
      exportRef.current = exportar ?? null
      hiddenLinks = [importar, exportar, create].filter((el): el is HTMLElement => Boolean(el))
      hiddenLinks.forEach((el) => (el.style.display = "none"))
      menuNode = document.createElement("div")
      menuNode.setAttribute(MENU_ATTR, "")
      sortButton.insertAdjacentElement("afterend", menuNode)
      setMenuHost(menuNode)
      return true
    }
    let observer: MutationObserver | undefined
    if (!attach()) {
      observer = new MutationObserver(() => {
        if (attach()) observer?.disconnect()
      })
      observer.observe(document.body, { childList: true, subtree: true })
    }
    return () => {
      observer?.disconnect()
      node?.remove()
      filterNode?.remove()
      if (sortNode && forwardToFilter) sortNode.removeEventListener("click", forwardToFilter, true)
      if (sortNode) {
        if (sortStyle === null) sortNode.removeAttribute("style")
        else sortNode.setAttribute("style", sortStyle)
      }
      menuNode?.remove()
      createNode?.remove()
      hiddenLinks.forEach((el) => el.style.removeProperty("display"))
      hiddenIcon?.style.removeProperty("display")
      if (hiddenFilter) hiddenFilter.removeAttribute("style")
      if (toolbarNode) {
        if (toolbarStyle === null) toolbarNode.removeAttribute("style")
        else toolbarNode.setAttribute("style", toolbarStyle)
      }
    }
  }, [])

  // Carregamento de produtos e coleções

  useEffect(() => {
    const load = async () => {
      try {
        const { count } = await sdk.admin.product.list({ limit: 1, fields: "id" })
        const { products } = await sdk.admin.product.list({ limit: Math.max(count, 1), fields: "id,title" })
        setCatalog(products.map((p) => ({ id: p.id, title: p.title ?? "" })))
      } catch {
        toast.error("Não foi possível carregar a lista de produtos para a seleção.")
      }
    }
    load()
    sdk.admin.productCollection
      .list({ limit: 200 })
      .then(({ collections: list }) => setCollections(list))
      .catch(() => toast.error("Não foi possível carregar as coleções."))
  }, [])

  // Caixas nas linhas da tabela

  // Coloca uma caixa em cada linha da tabela de produtos e mantém o estado marcado em dia.
  useEffect(() => {
    const titles = [...catalog].sort((a, b) => b.title.length - a.title.length)

    const sync = () => setPageState(syncBoxes(selectedRef.current))

    // Cada linha ganha uma coluna própria, antes do produto, só com a caixa. Assim a caixa
    // nunca se mistura com a foto nem com o título.
    const inject = () => {
      document.querySelectorAll<HTMLElement>("thead tr").forEach((head) => {
        if (head.querySelector(`[${COLUMN_ATTR}]`)) return
        const th = document.createElement("th")
        th.setAttribute(COLUMN_ATTR, "")
        th.style.width = "64px"
        th.style.minWidth = "64px"
        th.style.padding = "0"
        th.style.textAlign = "center"
        th.style.verticalAlign = "middle"

        // Caixa do cabeçalho: marca todos os produtos, ou desmarca os que já estão marcados.
        const all = document.createElement("input")
        all.type = "checkbox"
        all.setAttribute(HEADER_ATTR, "")
        all.setAttribute("aria-label", "Selecionar ou desmarcar todos os produtos")
        all.style.width = "18px"
        all.style.height = "18px"
        all.style.display = "block"
        all.style.margin = "0 auto"
        all.style.cursor = "pointer"
        all.addEventListener("click", (e) => e.stopPropagation())
        all.addEventListener("change", () => selectAllRef.current())

        th.appendChild(all)
        head.insertBefore(th, head.firstElementChild)
      })

      document.querySelectorAll<HTMLElement>("tbody tr").forEach((row) => {
        if (row.querySelector(`input[${CHECKBOX_ATTR}]`)) return
        const text = row.textContent ?? ""
        const match = titles.find((p) => p.title && text.includes(p.title))
        if (!match) return

        const td = document.createElement("td")
        td.setAttribute(COLUMN_ATTR, "")
        td.style.width = "64px"
        td.style.minWidth = "64px"
        td.style.padding = "0"
        td.style.textAlign = "center"
        td.style.verticalAlign = "middle"

        const box = document.createElement("input")
        box.type = "checkbox"
        box.setAttribute(CHECKBOX_ATTR, "")
        box.dataset.id = match.id
        box.checked = selectedRef.current.has(match.id)
        box.setAttribute("aria-label", `Selecionar ${match.title}`)
        box.style.width = "18px"
        box.style.height = "18px"
        box.style.display = "block"
        box.style.margin = "0 auto"
        box.style.cursor = "pointer"
        box.addEventListener("click", (e) => e.stopPropagation())
        box.addEventListener("change", () => toggleRef.current(match.id))

        td.appendChild(box)
        row.insertBefore(td, row.firstElementChild)
      })

      // Alinha o título "Produto" com a borda esquerda das fotos.
      const productTh = [...document.querySelectorAll<HTMLElement>("thead th")].find(
        (th) => th.textContent?.trim() === "Produto"
      )
      const firstPhoto = document.querySelector<HTMLElement>("tbody tr img")
      if (productTh && firstPhoto) {
        productTh.style.paddingLeft = `${firstPhoto.getBoundingClientRect().left - productTh.getBoundingClientRect().left}px`
      }

      // Alinha a caixa da barra de seleção com a caixa da coluna da tabela.
      const bar = document.querySelector<HTMLElement>(`[${HOST_ATTR}]`)
      const barCheck = bar?.querySelector<HTMLElement>('[role="checkbox"]')
      const headerCheck = document.querySelector<HTMLElement>(`input[${HEADER_ATTR}]`)
      if (bar && barCheck && headerCheck) {
        bar.style.left = "0px"
        const dx = headerCheck.getBoundingClientRect().left - barCheck.getBoundingClientRect().left
        bar.style.position = "relative"
        bar.style.left = `${dx}px`
      }
      sync()
    }

    inject()
    const observer = new MutationObserver(inject)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      document.querySelectorAll(`[${COLUMN_ATTR}]`).forEach((node) => node.remove())
    }
  }, [catalog])

  // Atualiza as caixas quando a seleção muda por um botão.
  useEffect(() => {
    setPageState(syncBoxes(selected))
  }, [selected, catalog])

  // Seleção

  // Seleciona (ou desmarca) só os produtos da página que está na tela.
  const selectAll = () => {
    const ids = pageIds()
    const allOnPage = ids.length > 0 && ids.every((id) => selected.has(id))
    setSelected((current) => {
      const next = new Set(current)
      ids.forEach((id) => (allOnPage ? next.delete(id) : next.add(id)))
      return next
    })
  }
  selectAllRef.current = selectAll

  // Ações em massa

  const setStatus = async (status: "published" | "draft") => {
    const ids = [...selected]
    setBusy(true)
    try {
      await sdk.admin.product.batch({ update: ids.map((id) => ({ id, status })) })
      toast.success(`${ids.length} produto(s) ${status === "published" ? "publicado(s)" : "definido(s) como rascunho"}.`)
      window.location.reload()
    } catch (err) {
      toast.error(`Não foi possível alterar o estado: ${err instanceof Error ? err.message : String(err)}`)
      setBusy(false)
    }
  }

  const applyCollection = async () => {
    const ids = [...selected]
    setBusy(true)
    try {
      const collection_id = collectionChoice === NO_COLLECTION ? null : collectionChoice
      await sdk.admin.product.batch({ update: ids.map((id) => ({ id, collection_id })) })
      toast.success(`${ids.length} produto(s) atualizado(s).`)
      window.location.reload()
    } catch (err) {
      toast.error(`Não foi possível atualizar: ${err instanceof Error ? err.message : String(err)}`)
      setBusy(false)
    }
  }

  const exportSelected = async () => {
    const ids = [...selected]
    if (ids.length === 0) {
      toast.error("Selecione os produtos que quer exportar.")
      return
    }
    setBusy(true)
    try {
      const { products } = await sdk.admin.product.list({
        id: ids,
        limit: ids.length,
        fields: "id,title,handle,status",
      })
      const rows = products.map((p) =>
        [p.id, p.title ?? "", p.handle ?? "", STATUS_LABEL[p.status] ?? p.status].map(csvCell).join(";")
      )
      const csv = ["id;titulo;handle;status", ...rows].join("\r\n")
      const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = "produtos-selecionados.csv"
      link.click()
      URL.revokeObjectURL(url)
      toast.success(`${products.length} produto(s) exportado(s).`)
    } catch (err) {
      toast.error(`Não foi possível exportar: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setBusy(false)
    }
  }

  const deleteSelected = async () => {
    const ids = [...selected]
    const confirmed = await prompt({
      title: `Excluir ${ids.length} produto(s)?`,
      description: "Esta ação é irreversível. Os produtos selecionados serão excluídos e saem da loja.",
      confirmText: "Excluir",
      cancelText: "Cancelar",
    })
    if (!confirmed) return
    setBusy(true)
    // Exclui um por um: produto com reserva de estoque não pode sair, e não deve impedir os outros.
    const failedIds: string[] = []
    let deleted = 0
    for (const id of ids) {
      try {
        await sdk.admin.product.delete(id)
        deleted += 1
      } catch {
        failedIds.push(id)
      }
    }
    if (failedIds.length === 0) {
      toast.success(`${deleted} produto(s) excluído(s).`)
      window.location.reload()
      return
    }
    // Finaliza o fluxo mesmo com falhas: remove os excluídos da lista e limpa a seleção.
    const failed = failedIds.map((id) => catalog.find((p) => p.id === id)?.title || id)
    setCatalog((current) => current.filter((p) => !ids.includes(p.id) || failedIds.includes(p.id)))
    setSelected(new Set())
    let notifyNote = ""
    try {
      const { sent, failed: emailFailed } = await sdk.client.fetch<{ sent: number; failed: number }>(
        "/admin/produtos-avisar-clientes",
        { method: "POST", body: { ids: failedIds } }
      )
      notifyNote = ` ${sent} cliente(s) avisado(s) por email${emailFailed ? `, ${emailFailed} não enviado(s)` : ""}.`
    } catch {
      notifyNote = " Não foi possível enviar os emails aos clientes."
    }
    toast.error(
      `${deleted} excluído(s). ${failed.length} não pôde(ram) ser excluído(s), provavelmente por ter(em) reservas de estoque: ${failed.join(", ")}.${notifyNote} Para outros casos, consulte o suporte.`
    )
    setBusy(false)
  }

  // Lixeira

  const loadTrash = async () => {
    try {
      const { products } = await sdk.client.fetch<{ products: TrashItem[] }>("/admin/produtos-lixeira")
      setTrash(products)
    } catch {
      toast.error("Não foi possível carregar a lixeira.")
    }
  }

  const toggleTrash = () => {
    if (!trashOpen) loadTrash()
    setTrashOpen((open) => !open)
  }

  const restoreFromTrash = async (id: string) => {
    setBusy(true)
    try {
      await sdk.client.fetch("/admin/produtos-lixeira", { method: "POST", body: { ids: [id] } })
      toast.success("Produto restaurado.")
      window.location.reload()
    } catch (err) {
      toast.error(`Não foi possível restaurar: ${err instanceof Error ? err.message : String(err)}`)
      setBusy(false)
    }
  }

  const bar = (
    <div className="flex flex-col gap-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Sem produtos marcados, a barra fica vazia; as funções aparecem quando a seleção começa. */}
        {selected.size > 0 && (
          <Checkbox
            aria-label="Selecionar os produtos da página"
            checked={pageState === "all" ? true : pageState === "some" ? "indeterminate" : false}
            onCheckedChange={selectAll}
            disabled={catalog.length === 0}
          />
        )}
        {selected.size > 0 && <Text size="small" weight="plus">{selected.size} selecionados</Text>}
        {selected.size > 0 && (
          <>
            <Button size="small" variant="secondary" onClick={() => setEditOpen((open) => !open)}>
              Editar em massa
            </Button>
            <Button size="small" variant="secondary" onClick={() => setStatus("draft")} disabled={busy}>
              Definir como rascunho
            </Button>
            <Button size="small" variant="danger" onClick={deleteSelected} disabled={busy}>
              Excluir
            </Button>
          </>
        )}
      </div>

      {trashOpen && (
        <div className="flex flex-col gap-y-2 rounded-lg border border-ui-border-base bg-ui-bg-subtle p-3">
          <Text size="small" weight="plus">Lixeira</Text>
          {trash.length === 0 && (
            <Text size="small" className="text-ui-fg-subtle">Nenhum produto na lixeira.</Text>
          )}
          {trash.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3">
              <Text size="small">{p.title ?? p.handle ?? p.id}</Text>
              <Button size="small" variant="secondary" onClick={() => restoreFromTrash(p.id)} disabled={busy}>
                Restaurar
              </Button>
            </div>
          ))}
        </div>
      )}

      {selected.size > 0 && editOpen && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-ui-border-base bg-ui-bg-subtle p-3">
          <div className="w-64">
            <Select value={collectionChoice} onValueChange={setCollectionChoice}>
              <Select.Trigger>
                <Select.Value placeholder="Escolha uma coleção" />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value={NO_COLLECTION}>Sem coleção (tirar da coleção)</Select.Item>
                {collections.map((c) => (
                  <Select.Item key={c.id} value={c.id}>{c.title}</Select.Item>
                ))}
              </Select.Content>
            </Select>
          </div>
          <Button size="small" onClick={() => setStatus("published")} disabled={busy}>
            Publicar
          </Button>
          <Button size="small" onClick={applyCollection} isLoading={busy} disabled={busy}>
            Aplicar à coleção
          </Button>
          <Button size="small" variant="transparent" onClick={() => setSelected(new Set())} disabled={busy}>
            Limpar seleção
          </Button>
        </div>
      )}
    </div>
  )

  return (
    <>
      {host ? createPortal(bar, host) : bar}
      {createHost &&
        createPortal(
          <Button size="small" variant="secondary" onClick={() => createRef.current?.click()}>
            Adicionar produto
          </Button>,
          createHost
        )}
      {menuHost &&
        createPortal(
          <DropdownMenu>
            <DropdownMenu.Trigger asChild>
              <IconButton size="small" variant="transparent" aria-label="Mais ações da lista">
                <EllipsisHorizontal />
              </IconButton>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content align="end">
              <DropdownMenu.Item className="gap-x-2" onClick={() => importRef.current?.click()}>
                <ArrowUpTray />
                Importar
              </DropdownMenu.Item>
              <DropdownMenu.Item className="gap-x-2" onClick={() => exportRef.current?.click()}>
                <ArrowDownTray />
                Exportar
              </DropdownMenu.Item>
              <DropdownMenu.Item className="gap-x-2" onClick={exportSelected}>
                <ArrowDownTray />
                Exportar CSV
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item className="gap-x-2" onClick={toggleTrash}>
                <Trash />
                Lixeira
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu>,
          menuHost
        )}
      {filterHost &&
        createPortal(
          <span className="flex items-center gap-x-1 pr-1 text-ui-fg-base">
            <Funnel />
            <Text size="small" weight="plus">Filtrar</Text>
          </span>,
          filterHost
        )}
    </>
  )
}

export const config = defineWidgetConfig({
  zone: "product.list.before",
})

export default ProductSelecaoWidget
