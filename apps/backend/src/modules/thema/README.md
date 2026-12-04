# Módulo thema

Gerencia os temas da loja e o editor de temas do painel (menu **Thema**). Segue o mesmo desenho do `checkout-settings`: módulo, workflows, rotas de API e páginas do painel.

## O que guarda

| Tabela | Conteúdo |
|---|---|
| `thema_theme` | Um tema por linha: nome, `role` (`main` ou `unpublished`), versão, origem, data de gravação e o **conteúdo editável** inteiro em `content` (JSON). `content_version` sobe a cada gravação. |
| `thema_setting` | Uma linha por área: `thema-store:v1` (Pública/Privada e data do lançamento) e `thema-private:v1` (hash da senha, mensagem aos visitantes e opção B2B). |
| `thema_page` | Uma página da loja por linha: título, endereço (`handle`), `visibility` (`visible` ou `hidden`), conteúdo em texto e a listagem em buscadores (`meta_title`, `meta_description`). |

Regras garantidas pelo banco: no máximo **um** tema publicado (índice único parcial `IDX_thema_theme_one_main`).

## Regras que ficam no serviço

- Limite de **20 temas** (`thema_limit_reached`).
- Publicar troca o tema da loja numa transação: o atual vira rascunho e o escolhido assume o lugar.
- Excluir é um soft delete e não vale para o tema publicado.
- Gravar o conteúdo valida tudo (`src/lib/thema/validate.ts`: tipos, limites, links, ids únicos, seções fixas) e **recusa se `baseVersion` não for a gravada**: outra janela gravou antes (HTTP 409). Com `force: true` grava mesmo assim.
- Tornar a loja privada exige senha (`thema_password_required`).
- A senha só existe como hash (scrypt com sal) e **nunca** sai em nenhuma resposta.

## Rotas (`/admin/thema`)

| Método e caminho | O que faz |
|---|---|
| `GET /themes` | Temas, catálogo, acesso à loja e modo privado. No primeiro acesso cria o tema padrão (Avallio), já publicado e ligado na loja. |
| `POST /themes` | Cria a partir de `duplicateFrom` (id), `catalogId` ou `import` (o `theme.json` de um zip). |
| `DELETE /themes/:id` | Exclui um rascunho. |
| `POST /themes/:id/publish` | Publica um rascunho. |
| `POST /themes/:id/rename` | Renomeia um tema: `{ name }`. Não muda o conteúdo nem a versão. |
| `GET /themes/:id/content` | Conteúdo do tema para o editor. |
| `POST /themes/:id/content` | Grava `{ baseVersion, content, force? }`. |
| `GET /settings` | Acesso à loja e modo privado, sem a senha. |
| `POST /settings` | Grava `{ visibility }` ou `{ private: { enabled, password?, visitorMessage, b2bOnly } }`. |
| `GET /pages` | Lista as páginas, da mais recente para a mais antiga. |
| `POST /pages` | Cria `{ title, visibility?, content? }`. |
| `DELETE /pages/:id` | Exclui uma página (soft delete). |

O corpo de `POST /themes/:id/content` aceita até 5 MB, o mesmo teto do checkout.

Erros de regra voltam como `400` com a mensagem `código: texto` (por exemplo `thema_limit_reached: ...`). O conflito de versão é `409`: o Medusa troca a mensagem dos conflitos por um texto genérico, então o painel reconhece pelo status.

## Pacote zip

Na tela Temas, **Importar tema** recebe um zip e **Baixar zip** (menu "…" de cada tema) gera um. O zip tem só um `theme.json` (`src/lib/thema/package.ts`):

```json
{ "format": "avallio-thema", "formatVersion": 1, "name": "Meu tema", "versionLabel": "v1", "content": { ... } }
```

- O `theme.json` pode estar na raiz ou dentro de uma única pasta (o "Compactar" do Windows cria essa pasta).
- O zip é aberto no painel (`src/admin/lib/thema/zip.ts`, com `fflate`). O servidor nunca descompacta nada: recebe o JSON e passa pelo mesmo `validateContent` do editor.
- Zip com código (`.tsx`, `.js`) é recusado: tema aqui é dado, não código.
- Importado entra sempre como rascunho, conta no limite de 20 temas e não muda a loja até ser publicado.
- `formatVersion` mais novo que o da loja é recusado. Campos que faltam (temas de antes de um campo existir) recebem o valor padrão do esquema, então campo novo sempre precisa de padrão.

## Código compartilhado

`src/lib/thema` é código puro (sem dependências de servidor) usado pelo backend **e** pelo painel: tipos, esquema do tema, operações sobre o conteúdo, histórico de desfazer, validação e o conteúdo inicial.

## Painel

`src/admin/routes/temas`: Temas, Preferências e Ajuda como abas; Editor, Código e Visualizar em `temas/:id/...`.

## Variáveis de ambiente

`STOREFRONT_URL` (opcional; sem ela vale o primeiro endereço de `STORE_CORS`): endereço da vitrine para a prévia ao vivo e os botões "Ver prévia" e "Abrir loja". A vitrine usa o tema publicado por padrão; a opção **Usar o tema publicado na loja**, em Thema > Preferências (`homeFromTheme`), desliga isso e a loja volta ao layout em código.

## Vitrine

`GET /store/thema` entrega o tema publicado (sem senha nem configurações da loja). Exige a chave publicável no cabeçalho, como o resto da API da loja. O storefront lê em `apps/storefront/src/lib/data/thema.ts` e desenha em `apps/storefront/src/modules/thema/components/sections.tsx`.

Com a opção ligada, a vitrine desenha: faixa de avisos, cabeçalho (nome da loja, posição do logo, links, busca, fixar no topo, cores) e rodapé (links em colunas, direitos) em todas as páginas; fontes, tamanho do texto e peso dos títulos; selo de desconto e parcelas nos cartões de produto; e na home o carrossel (só o primeiro slide), lista de coleções, coleção em destaque (inclusive "mais recentes"), texto rico, mídia com texto, texto com ícones e múltiplas colunas. Não desenhados: newsletter (não há cadastro de e-mail) e CSS personalizado das seções.

## Eventos

Nenhum emitido por enquanto.

## Testes

`integration-tests/http/thema.spec.ts`. No Windows o executor precisa de `DB_HOST=localhost`, `DB_USERNAME` e `DB_PASSWORD` (não existe `.env.test`). Com `DB_HOST` diferente de `localhost` o executor liga SSL e a conexão trava.

## Tema Avallio, exportação e código

- O catálogo tem o tema **Avallio** (página inicial completa: `hero`, `icons-with-text`, `category-list`, `product-grid`, `banner-pair`, `image-with-text`, `testimonials`, `faq`, `newsletter`) `src/lib/thema/seed.ts` monta o tema; `npx medusa exec ./src/scripts/publish-avallio-theme.ts` cria, publica e liga o Avallio na loja.
- Campos de imagem aceitam `product:N` (foto do N-ésimo produto mais recente da loja), além de `ph:*` e `https`.
- Exportação: menu "…" do editor e tela Código baixam o tema em zip ou `theme.json`, com o conteúdo da tela (salvo ou não).
- Código: a tela Código tem abas `theme.json` e `CSS da loja` (`settings.customCss`, até 5 MB no total do tema e 5000 caracteres no CSS). Cada seção tem `css` próprio, aplicado em `#sec-<id>`. A seção `custom-html` aceita HTML, limpo por `src/lib/thema/html.ts` (cópia igual em `apps/storefront/src/modules/thema/sanitize-html.ts`).

## Prévia ao vivo no editor

Na página inicial, o quadro de pré-visualização do editor é a **vitrine de verdade** num iframe (`apps/storefront/src/app/[countryCode]/[locale]/(preview)/thema-preview`), não mais a imitação em HTML do painel (que continua valendo para os outros modelos de página).

- O editor grava o que está na tela em `POST /admin/thema/preview` `{ token, content }` (400 ms depois de cada mudança, só se o conteúdo for válido). O rascunho fica em `thema_setting` com a chave `thema-preview:<token>`, some em 24 h e não passa pelo cache da loja.
- A vitrine lê em `GET /store/thema/preview/:token` (chave publicável, `Cache-Control: no-store`) e desenha cabeçalho, seções e rodapé do rascunho.
- A conversa entre painel e iframe é por `postMessage`, restrita ao endereço de cada lado: clique seleciona seção/bloco (`data-block-id`), e o painel manda realçar, rolar e recarregar (`router.refresh`, sem perder a rolagem).
- O painel descobre o endereço da vitrine por `__STOREFRONT_URL__` (`medusa-config.ts`: `STOREFRONT_URL` ou o primeiro de `STORE_CORS`). Sem ele, ou se a gravação do rascunho falhar, o editor volta à prévia desenhada pelo painel.

## O que ainda não existe

- As seções do corpo das páginas de produto, coleção, carrinho e conteúdo ainda usam o layout atual (cabeçalho e rodapé já seguem o tema).
- Imagens dentro do zip: imagens do tema continuam como endereços `https`.
- Criar tema em branco e atualização de versão de tema.
