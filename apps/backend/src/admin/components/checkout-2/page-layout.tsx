import { Container, Heading, Text, clx } from "@medusajs/ui"
import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"

export type PageTab = { to: string; label: string }

export const mainCheckoutModules: PageTab[] = [
  { to: "/checkout-2/personalizar", label: "Personalizar" },
  { to: "/checkout-2/provas-sociais", label: "Provas sociais" },
  { to: "/checkout-2/pagamentos", label: "Pagamento" },
  { to: "/checkout-2/regras", label: "Regras" },
  { to: "/checkout-2/redirecionamento", label: "Redirecionamento" },
  { to: "/checkout-2/scripts", label: "Scripts e meta tags" },
  { to: "/checkout-2/dados-da-loja", label: "Dados da loja" },
  { to: "/checkout-2/backup", label: "Backup local" },
  { to: "/checkout-2/simulador", label: "Simulador ao vivo" },
]

export const personalizeTabs: PageTab[] = [
  { to: "/checkout-2/personalizar", label: "Cabeçalho e timer" },
  { to: "/checkout-2/personalizar/aparencia", label: "Aparência e cores" },
  { to: "/checkout-2/personalizar/order-bump", label: "Order bump" },
  { to: "/checkout-2/personalizar/rodape", label: "Rodapé" },
  { to: "/checkout-2/personalizar/resumo", label: "Resumo" },
]

export const paymentTabs: PageTab[] = [
  { to: "/checkout-2/pagamentos", label: "Configurações" },
  { to: "/checkout-2/pagamentos/retentativa", label: "Retentativa" },
]

export const rulesTabs: PageTab[] = [
  { to: "/checkout-2/regras", label: "Regras" },
  { to: "/checkout-2/regras/checkout-rapido", label: "Checkout rápido" },
]

/** Moldura de toda tela do módulo: título, descrição e abas da seção. */
export const PageLayout = ({
  title,
  description,
  tabs,
  children,
}: {
  title: string
  description: string
  tabs?: PageTab[]
  children: ReactNode
}) => (
  <div className="flex flex-col gap-y-3">
    <Container className="divide-y p-0">
      {/* 1. Barra de Navegação de Todas as Seções do Checkout 2.0 */}
      <nav
        aria-label="Módulos do Checkout 2.0"
        className="flex items-center gap-x-1 overflow-x-auto px-4 py-2 bg-ui-bg-subtle/50"
      >
        <span className="text-xs font-bold text-ui-fg-muted uppercase tracking-wider pr-2 select-none">
          Checkout 2.0
        </span>
        {mainCheckoutModules.map((mod) => (
          <NavLink
            key={mod.to}
            to={mod.to}
            className={({ isActive }) =>
              clx(
                "txt-compact-small transition-fg whitespace-nowrap rounded-md px-3 py-1.5 font-medium outline-none",
                isActive
                  ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest font-semibold"
                  : "text-ui-fg-subtle hover:bg-ui-bg-subtle-hover hover:text-ui-fg-base"
              )
            }
          >
            {mod.label}
          </NavLink>
        ))}
      </nav>

      {/* 2. Título e Descrição da Tela Atual */}
      <div className="px-6 py-4">
        <Heading level="h1">{title}</Heading>
        <Text size="small" className="text-ui-fg-subtle mt-1">
          {description}
        </Text>
      </div>

      {/* 3. Sub-Abas quando a seção tiver múltiplos tópicos */}
      {tabs && (
        <nav
          aria-label={`Seções de ${title}`}
          className="flex gap-x-1 overflow-x-auto px-6 py-2"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end
              className={({ isActive }) =>
                clx(
                  "txt-compact-small-plus transition-fg whitespace-nowrap rounded-md px-3 py-1.5 outline-none focus-visible:shadow-borders-focus",
                  isActive
                    ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest"
                    : "text-ui-fg-subtle hover:bg-ui-bg-subtle-hover hover:text-ui-fg-base"
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      )}
    </Container>
    {children}
  </div>
)

/** Formulário à esquerda e prévia fixa à direita, para ver a mudança enquanto edita. */
export const EditorWithPreview = ({
  preview,
  children,
}: {
  preview: ReactNode
  children: ReactNode
}) => (
  <div className="grid items-start gap-3 xl:grid-cols-2">
    <div className="flex min-w-0 flex-col gap-y-3">{children}</div>
    <div className="min-w-0 xl:sticky xl:top-0">{preview}</div>
  </div>
)

/** Coluna única para as telas sem prévia. */
export const EditorColumn = ({ children }: { children: ReactNode }) => (
  <div className="flex max-w-[880px] flex-col gap-y-3">{children}</div>
)
