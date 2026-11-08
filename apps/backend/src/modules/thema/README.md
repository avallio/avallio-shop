# Módulo thema

Gerencia os temas da loja e o editor de temas do painel (menu **Thema**). Segue o mesmo desenho do `checkout-settings`: módulo, workflows, rotas de API e páginas do painel.

## O que guarda

| Tabela | Conteúdo |
|---|---|
| `thema_theme` | Um tema por linha: nome, `role` (`main` ou `unpublished`), versão, origem, data de gravação e o **conteúdo editável** inteiro em `content` (JSON). `content_version` sobe a cada gravação. |
| `thema_setting` | Uma linha por área: `thema-store:v1` (Pública/Privada e data do lançamento) e `thema-private:v1` (hash da senha, mensagem aos visitantes e opção B2B). |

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
| `GET /themes` | Temas, catálogo, acesso à loja e modo privado. No primeiro acesso cria o tema padrão. |
| `POST /themes` | Cria a partir de `duplicateFrom` (id) ou `catalogId`. |
| `DELETE /themes/:id` | Exclui um rascunho. |
| `POST /themes/:id/publish` | Publica um rascunho. |
| `GET /themes/:id/content` | Conteúdo do tema para o editor. |
| `POST /themes/:id/content` | Grava `{ baseVersion, content, force? }`. |
| `GET /settings` | Acesso à loja e modo privado, sem a senha. |
| `POST /settings` | Grava `{ visibility }` ou `{ private: { enabled, password?, visitorMessage, b2bOnly } }`. |

O corpo de `POST /themes/:id/content` aceita até 5 MB, o mesmo teto do checkout.

Erros de regra voltam como `400` com a mensagem `código: texto` (por exemplo `thema_limit_reached: ...`). O conflito de versão é `409`: o Medusa troca a mensagem dos conflitos por um texto genérico, então o painel reconhece pelo status.

## Código compartilhado

`src/lib/thema` é código puro (sem dependências de servidor) usado pelo backend **e** pelo painel: tipos, esquema do tema, operações sobre o conteúdo, histórico de desfazer, validação e o conteúdo inicial.

## Painel

`src/admin/routes/thema`: Temas, Preferências e Ajuda como abas; Editor, Código e Visualizar em `temas/:id/...`.

## Variáveis de ambiente

Nenhuma variável de ambiente. A página inicial usa o tema publicado quando a opção **Usar o tema publicado na página inicial** está ligada em Thema > Preferências (`homeFromTheme` nas configurações da loja). Desligada, ou sem tema, a home segue com o layout atual.

## Vitrine

`GET /store/thema` entrega o tema publicado (sem senha nem configurações da loja). Exige a chave publicável no cabeçalho, como o resto da API da loja. O storefront lê em `apps/storefront/src/lib/data/thema.ts` e desenha em `apps/storefront/src/modules/thema/components/sections.tsx`.

Desenhados por enquanto na home: carrossel (só o primeiro slide), lista de coleções, coleção em destaque, texto rico, mídia com texto, texto com ícones (sem ícones), múltiplas colunas. Não desenhados: newsletter, cabeçalho e rodapé do tema e CSS personalizado.

## Eventos

Nenhum emitido por enquanto.

## Testes

`integration-tests/http/thema.spec.ts`. No Windows o executor precisa de `DB_HOST=localhost`, `DB_USERNAME` e `DB_PASSWORD` (não existe `.env.test`). Com `DB_HOST` diferente de `localhost` o executor liga SSL e a conexão trava.

## O que ainda não existe

- A medição de desempenho (LCP, INP, CLS) não está ligada: a tela mostra "sem dados".
- A vitrine desenha só a home e só com `THEMA_HOME=on`. As páginas de produto, coleção e conteúdo ainda usam o layout atual.
- Criar tema em branco, baixar e importar zip e atualização de versão de tema.
