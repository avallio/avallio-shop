// Prepara e sobe a plataforma: gera infra/.env, migra o banco e inicia a loja.
// Uso, na raiz do projeto: node infra/scripts/bootstrap.mjs
import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const infraDir = join(dirname(fileURLToPath(import.meta.url)), "..")
const envPath = join(infraDir, ".env")
const SECRET_KEYS = [
  "POSTGRES_PASSWORD",
  "VALKEY_PASSWORD",
  "JWT_SECRET",
  "COOKIE_SECRET",
  "AUTH_MFA_ENCRYPTION_KEY",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "POSTGRES_OPS_PASSWORD",
  "UMAMI_APP_SECRET",
  "LISTMONK_ADMIN_PASSWORD",
]

const setEnvValue = (content, key, value) =>
  content.replace(new RegExp(`^${key}=.*$`, "m"), `${key}=${value}`)

const compose = (args, options = {}) =>
  execFileSync("docker", ["compose", ...args], {
    cwd: infraDir,
    stdio: "inherit",
    ...options,
  })

if (!existsSync(envPath)) {
  let content = readFileSync(join(infraDir, ".env.example"), "utf8")
  for (const key of SECRET_KEYS) {
    content = setEnvValue(content, key, randomBytes(32).toString("hex"))
  }
  writeFileSync(envPath, content)
  console.log("infra/.env criado com segredos aleatorios.")
}

console.log("Construindo as imagens e subindo o backend...")
compose(["up", "-d", "--build", "--wait", "caddy", "avallio-server", "avallio-worker", "db-backup"])

const token = compose(
  [
    "exec",
    "-T",
    "postgres",
    "psql",
    "-U",
    "avallio",
    "-d",
    "avallio",
    "-tAc",
    "select token from api_key where type = 'publishable' and revoked_at is null and deleted_at is null order by created_at limit 1",
  ],
  { stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" }
).trim()

if (!token) {
  throw new Error("Nenhuma chave publica encontrada. Crie uma no painel admin e rode de novo.")
}
writeFileSync(envPath, setEnvValue(readFileSync(envPath, "utf8"), "PUBLISHABLE_KEY", token))

console.log("Construindo a vitrine. Na primeira vez leva alguns minutos...")
compose(["up", "-d", "--build", "--wait", "storefront"])

console.log("Plataforma no ar. Veja os enderecos e os proximos passos em infra/README.md.")
