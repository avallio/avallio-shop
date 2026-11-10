import { createContext, useContext } from "react"

export interface StoreCollection {
  handle: string
  title: string
}

/** Coleções reais da loja, entregues pelo carregador do editor a todos os campos e à prévia. */
export const StoreCollectionsContext = createContext<StoreCollection[]>([])

export const useStoreCollections = () => useContext(StoreCollectionsContext)
