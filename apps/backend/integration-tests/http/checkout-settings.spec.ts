import { createUserAccountWorkflow } from "@medusajs/medusa/core-flows"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"

jest.setTimeout(120 * 1000)

const PATH = "/admin/checkout-2/settings"
const HEADER = "checkout-header-settings:v1"
const FOOTER = "checkout-footer-settings:v1"
const PAYMENTS = "checkout-payments:v1"
const itemPath = (key: string) => `${PATH}/${encodeURIComponent(key)}`

// Exemplo do formato que a tela de backup exporta e importa.
const BACKUP_DATA = {
  [HEADER]: { headerColor: "#123456", logoDataUrl: null, timerMinutes: 15 },
  [FOOTER]: { footerColor: "#FFFFFF", showSupport: true },
  "store-legal-info:v1": { storeName: "Avallio", taxId: "" },
  "checkout-summary-settings:v1": { showCoupon: true },
  "checkout-appearance-settings:v1": { primaryBg: "#000000" },
  "checkout-orderbump-style:v1": { offerBg: "#D4FFE2" },
  "checkout-rules-settings:v1": { pixDiscountPercent: 5 },
  "checkout-fast-settings:v1": { enabled: false },
  "checkout-redirect-settings:v1": { pixUrl: "https://example.com" },
  "checkout-scripts-settings:v1": { thankYouScript: "", metaTags: "" },
  "checkout-testimonies:v1": {
    items: [
      { id: "1", icon: "star", title: "Oi", text: "Texto", active: true },
    ],
  },
  [PAYMENTS]: {
    affiliations: [
      { id: "a1", gateway: "stripe", name: "Principal", active: true },
    ],
    routing: { visa: "a1", pix: null },
    retryEnabled: false,
  },
}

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

    beforeEach(async () => {
      admin = await loginAs("admin@test.com")
    })

    it("exige um administrador autenticado", async () => {
      const responses = await Promise.all([
        api.get(PATH).catch((e) => e.response),
        api.get(itemPath(HEADER)).catch((e) => e.response),
        api.post(PATH, { settings: {} }).catch((e) => e.response),
        api.delete(PATH).catch((e) => e.response),
      ])
      expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401])
    })

    it("começa vazio", async () => {
      const all = await api.get(PATH, admin)
      expect(all.data.settings).toEqual({})
      const one = await api.get(itemPath(HEADER), admin)
      expect(one.data.value).toBeNull()
    })

    it("mostra a outro administrador, em outra sessão, o que foi salvo", async () => {
      const value = { headerColor: "#123456", timerMinutes: 10 }
      const saved = await api.post(PATH, { settings: { [HEADER]: value } }, admin)
      expect(saved.data.settings[HEADER]).toEqual(value)

      const other = await loginAs("outro@test.com")
      const read = await api.get(itemPath(HEADER), other)
      expect(read.data.value).toEqual(value)
    })

    it("substitui o valor inteiro em vez de mesclar", async () => {
      await api.post(PATH, { settings: { [HEADER]: { a: 1, b: 2 } } }, admin)
      await api.post(PATH, { settings: { [HEADER]: { a: 3 } } }, admin)
      const read = await api.get(itemPath(HEADER), admin)
      expect(read.data.value).toEqual({ a: 3 })
    })

    it("recusa chave desconhecida sem gravar nada do pedido", async () => {
      const res = await api
        .post(PATH, { settings: { [HEADER]: { a: 1 }, outra: { b: 2 } } }, admin)
        .catch((e) => e.response)
      expect(res.status).toEqual(400)
      const all = await api.get(PATH, admin)
      expect(all.data.settings).toEqual({})

      const unknown = await api
        .get(itemPath("outra"), admin)
        .catch((e) => e.response)
      expect(unknown.status).toEqual(404)
    })

    it.each([[[1, 2]], ["texto"], [null]])(
      "recusa valor que não é objeto: %j",
      async (value) => {
        const res = await api
          .post(PATH, { settings: { [HEADER]: value } }, admin)
          .catch((e) => e.response)
        expect(res.status).toEqual(400)
      }
    )

    it("nunca grava segredos de gateway", async () => {
      const res = await api.post(
        PATH,
        {
          settings: {
            [PAYMENTS]: {
              affiliations: [
                {
                  id: "a1",
                  gateway: "stripe",
                  name: "Principal",
                  active: true,
                  apiKey: "sk_live_segredo",
                },
              ],
              routing: { visa: "a1" },
              retryEnabled: false,
              secretKey: "sk_live_segredo",
            },
          },
        },
        admin
      )
      expect(JSON.stringify(res.data)).not.toContain("segredo")
      const read = await api.get(itemPath(PAYMENTS), admin)
      expect(JSON.stringify(read.data)).not.toContain("segredo")
      expect(read.data.value).toEqual({
        affiliations: [
          { id: "a1", gateway: "stripe", name: "Principal", active: true },
        ],
        routing: { visa: "a1" },
        retryEnabled: false,
      })
    })

    it("aceita o maior logo que a tela permite", async () => {
      const logoDataUrl = `data:image/png;base64,${"A".repeat(700 * 1024)}`
      await api.post(PATH, { settings: { [HEADER]: { logoDataUrl } } }, admin)
      const read = await api.get(itemPath(HEADER), admin)
      expect(read.data.value.logoDataUrl).toEqual(logoDataUrl)
    })

    it("devolve na exportação todas as áreas de um backup importado", async () => {
      await api.post(PATH, { settings: BACKUP_DATA }, admin)
      const all = await api.get(PATH, admin)
      expect(all.data.settings).toEqual(BACKUP_DATA)
    })

    it("importa só as áreas do arquivo e mantém as outras", async () => {
      await api.post(PATH, { settings: { [FOOTER]: { keep: true } } }, admin)
      await api.post(PATH, { settings: { [HEADER]: { a: 1 } } }, admin)
      const all = await api.get(PATH, admin)
      expect(all.data.settings).toEqual({
        [FOOTER]: { keep: true },
        [HEADER]: { a: 1 },
      })
    })

    it("apaga tudo e permite salvar de novo a mesma área", async () => {
      await api.post(PATH, { settings: BACKUP_DATA }, admin)
      const deleted = await api.delete(PATH, admin)
      expect(deleted.data).toEqual({ deleted: true })
      const empty = await api.get(PATH, admin)
      expect(empty.data.settings).toEqual({})

      await api.post(PATH, { settings: { [HEADER]: { a: 1 } } }, admin)
      const read = await api.get(itemPath(HEADER), admin)
      expect(read.data.value).toEqual({ a: 1 })
    })
  },
})
