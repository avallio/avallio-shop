import { randomUUID } from "crypto"
import type { IFileModuleService } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const TIMEOUT_MS = 20_000
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

/**
 * Baixa a imagem do link da planilha, confere que é imagem e tamanho razoável,
 * e guarda no armazenamento de arquivos da loja. Devolve a URL nova.
 */
export const storeProductImage = async (fileService: IFileModuleService, url: string, handle: string) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `o site respondeu ${res.status}`)
  }

  const mimeType = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase()
  if (!mimeType.startsWith("image/")) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "o link não aponta para uma imagem")
  }

  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "a imagem passa de 5 MB")
  }

  const extension = EXTENSIONS[mimeType] ?? mimeType.split("/")[1]
  const [file] = await fileService.createFiles([
    {
      filename: `${handle}-${randomUUID().slice(0, 8)}.${extension}`,
      mimeType,
      content: buffer.toString("base64"),
      access: "public",
    },
  ])

  return file.url
}
