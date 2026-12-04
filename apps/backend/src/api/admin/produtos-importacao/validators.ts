import { z } from "@medusajs/framework/zod"

export const PostProductImportSchema = z.object({
  fileContent: z.string().min(1).max(5_000_000),
})

export type PostProductImportBody = z.infer<typeof PostProductImportSchema>
