// Zip de tema no navegador. Só o theme.json é lido; o servidor confere tudo de novo antes de gravar.
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate"
import { PACKAGE_FILE, buildPackage } from "../../../lib/thema/package"
import type { ThemeContent } from "../../../lib/thema/types"

const ZIP_MAX = 5 * 1024 * 1024
const JSON_MAX = 1024 * 1024
const CODE_RE = /\.(tsx?|jsx?|mjs|cjs)$/i

/** theme.json na raiz ou dentro de uma única pasta (o "Compactar" do Windows cria essa pasta). */
const isPackageFile = (path: string) => path === PACKAGE_FILE || /^[^/]+\/theme\.json$/.test(path)

export async function readThemeZip(file: File): Promise<unknown> {
  if (file.size > ZIP_MAX) {
    throw new Error("O zip passa de 5 MB.")
  }
  let entries: Record<string, Uint8Array>
  const names: string[] = []
  try {
    entries = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => {
        names.push(f.name)
        return isPackageFile(f.name) && f.originalSize <= JSON_MAX
      },
    })
  } catch {
    throw new Error("Não foi possível abrir o zip. Confira se o arquivo não está corrompido.")
  }
  const found = Object.keys(entries).sort((a, b) => a.length - b.length)[0]
  if (!found) {
    if (names.some((n) => CODE_RE.test(n))) {
      throw new Error("Este zip tem arquivos de código e não um tema. Os temas da loja são pacotes com theme.json.")
    }
    throw new Error("O zip não tem o arquivo theme.json (na raiz ou numa única pasta), ou ele passa de 1 MB.")
  }
  try {
    return JSON.parse(strFromU8(entries[found]))
  } catch {
    throw new Error("O theme.json do zip não é um JSON válido.")
  }
}

const slug = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "tema"

/** Baixa o tema como zip com um theme.json na raiz, pronto para importar de novo. */
export function downloadThemeZip(name: string, versionLabel: string | null, content: ThemeContent) {
  const json = JSON.stringify(buildPackage(name, versionLabel, content), null, 2)
  const zip = zipSync({ [PACKAGE_FILE]: strToU8(json) }, { level: 6 })
  // zipSync sempre devolve um Uint8Array sobre ArrayBuffer comum; o cast só ajusta o tipo do TS 5.7+.
  const url = URL.createObjectURL(new Blob([zip as Uint8Array<ArrayBuffer>], { type: "application/zip" }))
  const a = document.createElement("a")
  a.href = url
  a.download = `${slug(name)}.zip`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
