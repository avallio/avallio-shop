import { Container, Heading, Text, clx } from "@medusajs/ui"
import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"

export type PageTab = { to: string; label: string }

/** Abas do módulo. Todas as telas de gestão ficam dentro do Thema. */
export const themaTabs: PageTab[] = [
  { to: "/thema/temas", label: "Temas" },
  { to: "/thema/preferencias", label: "Preferências" },
  { to: "/thema/ajuda", label: "Ajuda" },
]

/** Moldura de toda tela do módulo: título, descrição e abas. */
export const PageLayout = ({
  title,
  description,
  tabs,
  actions,
  children,
}: {
  title: string
  description: string
  tabs?: PageTab[]
  actions?: ReactNode
  children: ReactNode
}) => (
  <div className="flex flex-col gap-y-3">
    <style>{`
      html, body, #root, * {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
      }
      *::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
        background: transparent !important;
      }
    `}</style>
    <Container className="divide-y p-0">
      <div className="flex items-start justify-between gap-x-4 px-6 py-4">
        <div>
          <Heading level="h1">{title}</Heading>
          <Text size="small" className="text-ui-fg-subtle mt-1">
            {description}
          </Text>
        </div>
        {actions}
      </div>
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
