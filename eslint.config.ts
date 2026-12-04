import { defineConfig } from "eslint/config"
import medusa from "@medusajs/eslint-plugin"

export default defineConfig([
  { ignores: ["apps/backend/static/**"] },
  ...medusa.configs.recommended,
])
