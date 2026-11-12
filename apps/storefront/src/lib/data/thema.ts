import { sdk } from "@lib/config"
import type { ThemaContent, ThemaPublished } from "@modules/thema/types"

/** Tema publicado na loja. Sem tema ou sem API, devolve null e a home segue como está. */
export const getPublishedTheme = async (): Promise<ThemaPublished | null> => {
  return sdk.client
    .fetch<{ published: ThemaPublished | null }>(`/store/thema`, {
      method: "GET",
      next: { revalidate: 60 },
    })
    .then(({ published }) => published)
    .catch(() => null)
}

/** Rascunho que o editor de temas do painel está mostrando. Sempre fresco: nunca passa pelo cache. */
export const getPreviewTheme = async (token: string): Promise<ThemaContent | null> => {
  if (!/^[A-Za-z0-9-]{16,64}$/.test(token)) {
    return null
  }
  return sdk.client
    .fetch<{ preview: { content: ThemaContent } | null }>(`/store/thema/preview/${token}`, {
      method: "GET",
      cache: "no-store",
    })
    .then(({ preview }) => preview?.content ?? null)
    .catch(() => null)
}

/** Conteúdo do tema publicado, só quando a loja liga o tema em Thema > Preferências. Senão null e a vitrine segue como está. */
export const getActiveTheme = async (): Promise<ThemaContent | null> => {
  const published = await getPublishedTheme()
  return published?.homeFromTheme ? published.content : null
}
