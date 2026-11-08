import { sdk } from "@lib/config"
import type { ThemaPublished } from "@modules/thema/types"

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