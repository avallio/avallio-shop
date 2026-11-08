import { z } from "@medusajs/framework/zod"

// Cria um tema novo a partir de uma cópia ou do catálogo. Exatamente um dos dois.
export const PostThemaThemeSchema = z
  .strictObject({
    duplicateFrom: z.string().min(1).max(100).optional(),
    catalogId: z.string().min(1).max(100).optional(),
  })
  .refine((b) => Boolean(b.duplicateFrom) !== Boolean(b.catalogId), {
    message: "Informe duplicateFrom ou catalogId, só um dos dois.",
  })

// A forma do conteúdo (seções, blocos, links, limites) é conferida em src/lib/thema/validate.ts, no serviço.
export const PostThemaContentSchema = z.strictObject({
  baseVersion: z.number().int().min(0),
  content: z.record(z.string(), z.unknown()),
  force: z.boolean().optional(),
})

export const PostThemaSettingsSchema = z
  .strictObject({
    homeFromTheme: z.boolean().optional(),
    visibility: z.enum(["public", "private"]).optional(),
    private: z
      .strictObject({
        enabled: z.boolean(),
        password: z.string().max(200).optional(),
        visitorMessage: z.string().max(5000),
        b2bOnly: z.boolean(),
      })
      .optional(),
  })
  .refine((b) => b.homeFromTheme !== undefined || b.visibility !== undefined || b.private !== undefined, {
    message: "Informe homeFromTheme, visibility ou private.",
  })

export type PostThemaThemeBody = z.infer<typeof PostThemaThemeSchema>
export type PostThemaContentBody = z.infer<typeof PostThemaContentSchema>
export type PostThemaSettingsBody = z.infer<typeof PostThemaSettingsSchema>
