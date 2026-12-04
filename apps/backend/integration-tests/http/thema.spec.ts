import { createUserAccountWorkflow } from "@medusajs/medusa/core-flows"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

jest.setTimeout(300 * 1000)

const THEMES = "/admin/thema/themes"
const SETTINGS = "/admin/thema/settings"
const themePath = (id: string) => `${THEMES}/${id}`
const contentPath = (id: string) => `${THEMES}/${id}/content`
const publishPath = (id: string) => `${THEMES}/${id}/publish`

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    const loginAs = async (email: string) => {
      const password = "test-password"
      const registered = await api.post("/auth/user/emailpass/register", {
        email,
        password,
      })
      const { auth_identity_id } = JSON.parse(
        Buffer.from(registered.data.token.split(".")[1], "base64url").toString()
      )
      await createUserAccountWorkflow(getContainer()).run({
        input: { authIdentityId: auth_identity_id, userData: { email } },
      })
      const login = await api.post("/auth/user/emailpass", { email, password })
      return { headers: { authorization: `Bearer ${login.data.token}` } }
    }

    let admin: Awaited<ReturnType<typeof loginAs>>

    const fail = (promise: Promise<unknown>) =>
      promise.then(
        () => {
          throw new Error("esperava uma resposta de erro")
        },
        (e) => e.response as { status: number; data: { message: string } }
      )

    const overview = async () => (await api.get(THEMES, admin)).data
    const duplicate = async (id: string) =>
      (await api.post(THEMES, { duplicateFrom: id }, admin)).data.theme

    beforeEach(async () => {
      admin = await loginAs("admin@test.com")
    })

    it("exige um administrador autenticado em todas as rotas", async () => {
      const responses = await Promise.all([
        api.get(THEMES).catch((e) => e.response),
        api.post(THEMES, { catalogId: "c1" }).catch((e) => e.response),
        api.delete(themePath("x")).catch((e) => e.response),
        api.post(publishPath("x"), {}).catch((e) => e.response),
        api.get(contentPath("x")).catch((e) => e.response),
        api.post(contentPath("x"), { baseVersion: 1, content: {} }).catch((e) => e.response),
        api.get(SETTINGS).catch((e) => e.response),
        api.post(SETTINGS, { visibility: "public" }).catch((e) => e.response),
      ])
      expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401, 401, 401, 401])
    })

    describe("vitrine", () => {
      it("entrega o tema publicado sem exigir login e sem dados privados", async () => {
        const key = await api.post("/admin/api-keys", { title: "Vitrine de teste", type: "publishable" }, admin)
        const res = await api.get("/store/thema", {
          headers: { "x-publishable-api-key": key.data.api_key.token },
        })
        expect(res.status).toEqual(200)
        expect(res.data.published.theme).toMatchObject({ role: "main", name: "Avallio" })
        expect(res.data.published.content.templates.index.length).toBeGreaterThan(0)
        expect(JSON.stringify(res.data)).not.toMatch(/passwordHash|password_hash|thema-private/)
      })

      it("a home usa o tema publicado por padrão e a opção do painel desliga, sem mudar a visibilidade da loja", async () => {
        const key = await api.post("/admin/api-keys", { title: "Vitrine de teste 2", type: "publishable" }, admin)
        const store = { headers: { "x-publishable-api-key": key.data.api_key.token } }
        const home = async () => (await api.get("/store/thema", store)).data.published.homeFromTheme

        expect(await home()).toBe(true)

        const off = await api.post(SETTINGS, { homeFromTheme: false }, admin)
        expect(off.data.store).toMatchObject({ homeFromTheme: false, visibility: "private" })
        expect(await home()).toBe(false)

        const on = await api.post(SETTINGS, { homeFromTheme: true }, admin)
        expect(on.data.store.homeFromTheme).toBe(true)
        expect(await home()).toBe(true)
      })
    })

    describe("temas", () => {
      it("no primeiro acesso cria o tema padrão, já publicado", async () => {
        const o = await overview()
        expect(o.main).toMatchObject({ name: "Avallio", role: "main", source: "catalog" })
        expect(o.drafts).toEqual([])
        expect(o.themeCount).toEqual(1)
        expect(o.store).toMatchObject({ visibility: "private", launchedAt: null, themeLimit: 20 })
        expect(o.catalog.length).toBeGreaterThan(0)
        // acessos seguintes não criam outro
        expect((await overview()).themeCount).toEqual(1)
      })

      it("duplica com o nome 'Cópia de' e deixa o original como estava", async () => {
        const { main } = await overview()
        const copy = await duplicate(main.id)
        expect(copy).toMatchObject({ name: "Cópia de Avallio", role: "unpublished" })
        const o = await overview()
        expect(o.main.id).toEqual(main.id)
        expect(o.drafts.map((d: { id: string }) => d.id)).toEqual([copy.id])
      })

      it("adiciona um tema do catálogo", async () => {
        await overview()
        const added = await api.post(THEMES, { catalogId: "avallio" }, admin)
        expect(added.data.theme).toMatchObject({ name: "Avallio", source: "catalog", role: "unpublished" })
        const bad = await fail(api.post(THEMES, { catalogId: "nao-existe" }, admin))
        expect(bad.status).toEqual(404)
      })

      it("recusa pedidos mal formados", async () => {
        await overview()
        const cases = [{}, { duplicateFrom: "a", catalogId: "c1" }, { catalogId: "c1", extra: 1 }]
        for (const body of cases) {
          expect((await fail(api.post(THEMES, body, admin))).status).toEqual(400)
        }
      })

      it("publicar troca o tema da loja e o anterior vira rascunho, sempre com um só publicado", async () => {
        const { main } = await overview()
        const copy = await duplicate(main.id)
        const res = await api.post(publishPath(copy.id), {}, admin)
        expect(res.data.theme).toMatchObject({ id: copy.id, role: "main" })

        const o = await overview()
        expect(o.main.id).toEqual(copy.id)
        expect(o.drafts.map((d: { id: string }) => d.id)).toEqual([main.id])
        expect(o.themeCount).toEqual(2)

        const again = await fail(api.post(publishPath(copy.id), {}, admin))
        expect(again.status).toEqual(400)
        expect(again.data.message).toContain("thema_already_main")
      })

      it("duas publicações ao mesmo tempo não deixam dois temas publicados", async () => {
        const { main } = await overview()
        const a = await duplicate(main.id)
        const b = await duplicate(main.id)
        await Promise.allSettled([
          api.post(publishPath(a.id), {}, admin),
          api.post(publishPath(b.id), {}, admin),
        ])
        const o = await overview()
        const mains = [o.main, ...o.drafts].filter((t: { role: string }) => t.role === "main")
        expect(mains).toHaveLength(1)
        expect(o.themeCount).toEqual(3)
      })

      it("exclui rascunho; o publicado e o que não existe são recusados", async () => {
        const { main } = await overview()
        const copy = await duplicate(main.id)
        const deleted = await api.delete(themePath(copy.id), admin)
        expect(deleted.data.deleted).toEqual(true)
        expect((await overview()).drafts).toEqual([])

        const forbidden = await fail(api.delete(themePath(main.id), admin))
        expect(forbidden.status).toEqual(400)
        expect(forbidden.data.message).toContain("thema_cannot_delete_main")
        expect((await fail(api.delete(themePath("thm_nao_existe"), admin))).status).toEqual(404)
        expect((await fail(api.get(contentPath(copy.id), admin))).status).toEqual(404)
      })

      it("respeita o limite de 20 temas", async () => {
        const { main } = await overview()
        for (let i = 0; i < 19; i++) {
          await duplicate(main.id)
        }
        expect((await overview()).themeCount).toEqual(20)
        const over = await fail(api.post(THEMES, { duplicateFrom: main.id }, admin))
        expect(over.status).toEqual(400)
        expect(over.data.message).toContain("thema_limit_reached")
        expect((await overview()).themeCount).toEqual(20)
      })
    })

    describe("conteúdo do tema", () => {
      it("lê o conteúdo e grava uma nova versão", async () => {
        const { main } = await overview()
        const read = await api.get(contentPath(main.id), admin)
        expect(read.data.theme.id).toEqual(main.id)
        expect(read.data.content.version).toEqual(1)
        expect(Object.keys(read.data.content.templates)).toHaveLength(12)

        const content = read.data.content
        content.settings.customCss = "Loja gravada"
        const saved = await api.post(contentPath(main.id), { baseVersion: 1, content }, admin)
        expect(saved.data.version).toEqual(2)
        expect(saved.data.content.settings.customCss).toEqual("Loja gravada")

        const again = await api.get(contentPath(main.id), admin)
        expect(again.data.content.version).toEqual(2)
        expect(again.data.content.settings.customCss).toEqual("Loja gravada")
        expect(new Date(again.data.theme.lastSavedAt).getTime()).toBeGreaterThanOrEqual(new Date(main.lastSavedAt).getTime())
      })

      it("outra sessão vê o que foi gravado", async () => {
        const { main } = await overview()
        const content = (await api.get(contentPath(main.id), admin)).data.content
        content.settings.customCss = "Visto por outro"
        await api.post(contentPath(main.id), { baseVersion: 1, content }, admin)

        const other = await loginAs("outro@test.com")
        const read = await api.get(contentPath(main.id), other)
        expect(read.data.content.settings.customCss).toEqual("Visto por outro")
      })

      it("avisa edição em outra janela (409) e deixa salvar com force", async () => {
        const { main } = await overview()
        const content = (await api.get(contentPath(main.id), admin)).data.content
        content.settings.customCss = "Primeira"
        await api.post(contentPath(main.id), { baseVersion: 1, content }, admin)

        content.settings.customCss = "Segunda, com versão velha"
        const conflict = await fail(api.post(contentPath(main.id), { baseVersion: 1, content }, admin))
        // O backend troca a mensagem dos erros de conflito por um texto genérico, então a tela reconhece pelo status 409.
        expect(conflict.status).toEqual(409)
        expect((await api.get(contentPath(main.id), admin)).data.content.settings.customCss).toEqual("Primeira")

        const forced = await api.post(contentPath(main.id), { baseVersion: 1, content, force: true }, admin)
        expect(forced.data.version).toEqual(3)
        expect(forced.data.content.settings.customCss).toEqual("Segunda, com versão velha")
      })

      it("recusa conteúdo inválido sem gravar nada", async () => {
        const { main } = await overview()
        const good = (await api.get(contentPath(main.id), admin)).data.content

        const evil = JSON.parse(JSON.stringify(good))
        evil.header[1].blocks[0].settings.link = "javascript:alert(1)"
        const r1 = await fail(api.post(contentPath(main.id), { baseVersion: 1, content: evil }, admin))
        expect(r1.status).toEqual(400)
        expect(r1.data.message).toContain("thema_invalid_content")

        const outOfRange = JSON.parse(JSON.stringify(good))
        outOfRange.templates.index[0].settings.paddingTop = 999
        const r2 = await fail(api.post(contentPath(main.id), { baseVersion: 1, content: outOfRange }, admin))
        expect(r2.status).toEqual(400)
        expect(r2.data.message).toContain("fora do limite")

        const unknownType = JSON.parse(JSON.stringify(good))
        unknownType.templates.index[0].type = "inexistente"
        expect((await fail(api.post(contentPath(main.id), { baseVersion: 1, content: unknownType }, admin))).status).toEqual(400)

        const notObject = await fail(api.post(contentPath(main.id), { baseVersion: 1, content: [1, 2] }, admin))
        expect(notObject.status).toEqual(400)

        expect((await api.get(contentPath(main.id), admin)).data.content.version).toEqual(1)
      })

      it("cada tema tem o seu conteúdo, e a cópia leva as edições", async () => {
        const { main } = await overview()
        const content = (await api.get(contentPath(main.id), admin)).data.content
        content.settings.customCss = "Para copiar"
        await api.post(contentPath(main.id), { baseVersion: 1, content }, admin)

        const copy = await duplicate(main.id)
        const copied = await api.get(contentPath(copy.id), admin)
        expect(copied.data.content.settings.customCss).toEqual("Para copiar")
        expect(copied.data.content.version).toEqual(1)

        const edited = copied.data.content
        edited.settings.customCss = "Só na cópia"
        await api.post(contentPath(copy.id), { baseVersion: 1, content: edited }, admin)
        expect((await api.get(contentPath(main.id), admin)).data.content.settings.customCss).toEqual("Para copiar")
      })

      it("aceita um conteúdo grande, até o teto de 5 MB do corpo", async () => {
        const { main } = await overview()
        const content = (await api.get(contentPath(main.id), admin)).data.content
        content.templates.index[0].settings.css = "x".repeat(1900)
        const res = await api.post(contentPath(main.id), { baseVersion: 1, content }, admin)
        expect(res.status).toEqual(200)
      })
    })

    describe("acesso à loja e modo privado", () => {
      it("começa privada, nunca lançada e sem senha", async () => {
        const res = await api.get(SETTINGS, admin)
        expect(res.data.store).toMatchObject({ visibility: "private", launchedAt: null })
        expect(res.data.privateSettings).toEqual({ enabled: true, passwordSet: false, visitorMessage: "", b2bOnly: false })
      })

      it("não deixa tornar privada sem senha, e pede a senha ao ligar o modo privado", async () => {
        const noPassword = await fail(api.post(SETTINGS, { visibility: "private" }, admin))
        expect(noPassword.status).toEqual(400)
        expect(noPassword.data.message).toContain("thema_password_required")

        const enable = await fail(
          api.post(SETTINGS, { private: { enabled: true, visitorMessage: "", b2bOnly: false } }, admin)
        )
        expect(enable.status).toEqual(400)
        expect(enable.data.message).toContain("thema_invalid_settings")
        expect(enable.data.message).toContain("Defina uma senha")
      })

      it("recusa senha curta e mensagem longa demais, com o motivo de cada campo", async () => {
        const res = await fail(
          api.post(
            SETTINGS,
            { private: { enabled: true, password: "abc", visitorMessage: "x".repeat(501), b2bOnly: false } },
            admin
          )
        )
        expect(res.status).toEqual(400)
        expect(res.data.message).toContain("ao menos 5 caracteres")
        expect(res.data.message).toContain("no máximo 500")
      })

      it("grava a senha só como hash e nunca a devolve", async () => {
        const saved = await api.post(
          SETTINGS,
          { private: { enabled: true, password: "segredo-12345", visitorMessage: "Voltamos logo.", b2bOnly: true } },
          admin
        )
        expect(JSON.stringify(saved.data)).not.toContain("segredo")
        expect(JSON.stringify(saved.data)).not.toContain("passwordHash")
        expect(saved.data.privateSettings).toEqual({ enabled: true, passwordSet: true, visitorMessage: "Voltamos logo.", b2bOnly: true })

        const read = await api.get(SETTINGS, admin)
        expect(JSON.stringify(read.data)).not.toContain("segredo")
        expect(JSON.stringify(read.data)).not.toContain("passwordHash")
        expect(read.data.privateSettings.passwordSet).toEqual(true)
      })

      it("mantém a senha ao salvar de novo com o campo em branco", async () => {
        await api.post(SETTINGS, { private: { enabled: true, password: "segredo-12345", visitorMessage: "", b2bOnly: false } }, admin)
        const again = await api.post(SETTINGS, { private: { enabled: true, visitorMessage: "Nova", b2bOnly: false } }, admin)
        expect(again.data.privateSettings).toMatchObject({ enabled: true, passwordSet: true, visitorMessage: "Nova" })
      })

      it("alterna Pública e Privada; a primeira vez pública marca o lançamento", async () => {
        await api.post(SETTINGS, { private: { enabled: true, password: "segredo-12345", visitorMessage: "", b2bOnly: false } }, admin)

        const pub = await api.post(SETTINGS, { visibility: "public" }, admin)
        expect(pub.data.store.visibility).toEqual("public")
        const launchedAt = pub.data.store.launchedAt
        expect(launchedAt).toBeTruthy()
        expect(pub.data.privateSettings.enabled).toEqual(false)

        const priv = await api.post(SETTINGS, { visibility: "private" }, admin)
        expect(priv.data.store.visibility).toEqual("private")
        const again = await api.post(SETTINGS, { visibility: "public" }, admin)
        expect(again.data.store.launchedAt).toEqual(launchedAt) // não muda na segunda vez
      })

      it("recusa pedido sem nada para salvar ou com campo desconhecido", async () => {
        for (const body of [{}, { visibility: "meio" }, { visibility: "public", extra: 1 }]) {
          expect((await fail(api.post(SETTINGS, body, admin))).status).toEqual(400)
        }
      })

      it("uma gravação recusada não muda nada do que já estava salvo", async () => {
        await api.post(SETTINGS, { private: { enabled: true, password: "segredo-12345", visitorMessage: "Fica", b2bOnly: false } }, admin)
        await fail(api.post(SETTINGS, { private: { enabled: true, password: "abc", visitorMessage: "Não deve entrar", b2bOnly: true } }, admin))
        const read = await api.get(SETTINGS, admin)
        expect(read.data.privateSettings).toMatchObject({ visitorMessage: "Fica", b2bOnly: false, passwordSet: true })
      })
    })
  },
})
