import { Container, Heading, Text } from "@medusajs/ui"
import type { ReactNode } from "react"
import { SHORTCUTS } from "../../../lib/thema/shortcuts"

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-y-2 px-6 py-4">
    <Heading level="h2">{title}</Heading>
    {children}
  </section>
)

const P = ({ children }: { children: ReactNode }) => <Text size="small">{children}</Text>

const List = ({ items }: { items: ReactNode[] }) => (
  <ul className="txt-small flex list-disc flex-col gap-y-1 pl-5">
    {items.map((i, n) => (
      <li key={n}>{i}</li>
    ))}
  </ul>
)

export const Help = () => (
  <Container className="max-w-[880px] divide-y p-0">
    <Block title="O que o editor faz">
      <P>
        O editor deixa você mudar o conteúdo, o layout, a tipografia e as cores da loja sem mexer em código. A
        pré-visualização ao lado atualiza a cada mudança. Nada vale para a loja até você salvar.
      </P>
    </Block>

    <Block title="As quatro áreas da tela">
      <List
        items={[
          <>
            <strong>Barra superior:</strong> sair, alternar entre Seções e Configurações do tema, nome e situação do
            tema (Ativo ou Rascunho), seletor de página, inspetor, celular, desfazer, refazer, menu e Salvar.
          </>,
          <>
            <strong>Estrutura da página:</strong> as seções e os blocos da página aberta, em três grupos. Cabeçalho e
            Rodapé valem para todas as páginas. Modelo é o corpo da página.
          </>,
          <>
            <strong>Pré-visualização:</strong> a loja de teste. Com o inspetor ligado, clicar num elemento seleciona a
            seção ou o bloco.
          </>,
          <>
            <strong>Configurações:</strong> os campos da seção ou do bloco selecionado. Em janelas estreitas esse
            painel sobe pela parte de baixo da tela.
          </>,
        ]}
      />
    </Block>

    <Block title="Seções e blocos">
      <List
        items={[
          "Para adicionar, use “Adicionar seção” no grupo ou “Adicionar bloco” dentro de uma seção. Cada grupo aceita só alguns tipos de seção.",
          "Para mover, arraste pela alça ou use Alt + seta para cima ou para baixo. Soltar num lugar que o tipo não aceita faz o item voltar.",
          "Ocultar tira o item da loja sem apagar as configurações. Remover apaga, e dá para desfazer com Ctrl + Z até salvar.",
          "Cabeçalho, rodapé e o conteúdo principal de cada página fazem parte da estrutura: não podem ser removidos, ocultados nem movidos.",
        ]}
      />
    </Block>

    <Block title="Outras páginas e configurações do tema">
      <P>
        O seletor de página, no centro da barra superior, troca o modelo que você edita. Produtos, Coleções, Páginas,
        Blogs e Posts abrem um submenu com exemplos. Em Configurações do tema ficam as cores, a tipografia, o layout,
        os botões, as animações e o carrinho, que valem para a loja inteira.
      </P>
    </Block>

    <Block title="Salvar, publicar e sair">
      <List
        items={[
          "Salvar fica ativo só quando há mudanças. Depois de salvar, o histórico de desfazer recomeça.",
          "Se outra janela gravou antes de você, o editor avisa e deixa você escolher entre recarregar e salvar mesmo assim.",
          "Em um rascunho aparece também o botão Publicar. Se houver mudanças não salvas, ele salva primeiro.",
          "Sair com mudanças não salvas pede confirmação.",
        ]}
      />
    </Block>

    <Block title="Atalhos do teclado">
      <Text size="small" className="text-ui-fg-subtle">
        No Mac, use ⌘ no lugar de Ctrl. Os atalhos de seção não funcionam enquanto você digita num campo.
      </Text>
      {SHORTCUTS.map((g) => (
        <div key={g.title}>
          <Text size="small" weight="plus" className="mb-1">
            {g.title}
          </Text>
          <dl className="m-0 flex flex-col">
            {g.items.map((i) => (
              <div key={i.keys} className="border-ui-border-base txt-compact-small flex items-start justify-between gap-x-4 border-t py-2">
                <dt>{i.action}</dt>
                <dd className="text-ui-fg-subtle m-0 shrink-0 font-mono">{i.keys}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </Block>

    <Block title="O que este editor não faz">
      <P>
        Ele trabalha com o formato de tema deste módulo. Não abre temas Liquid de terceiros, não tem incorporações de
        apps e não tem assistente de IA.
      </P>
    </Block>
  </Container>
)
