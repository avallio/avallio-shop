import { z } from "@medusajs/framework/zod"

// Cria um tema novo a partir de uma cópia, do catálogo ou de um pacote importado. Exatamente um dos três.
export const PostThemaThemeSchema = z
  .strictObject({
    duplicateFrom: z.string().min(1).max(100).optional(),
    catalogId: z.string().min(1).max(100).optional(),
    // O theme.json inteiro, lido do zip no painel. Envelope e conteúdo são conferidos no serviço.
    import: z.record(z.string(), z.unknown()).optional(),
  })
  .refine((b) => [b.duplicateFrom, b.catalogId, b.import].filter(Boolean).length === 1, {
    message: "Informe duplicateFrom, catalogId ou import, só um dos três.",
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

// Rascunho de pré-visualização: o conteúdo que está na tela do editor, com um token gerado pelo painel.
export const PostThemaPreviewSchema = z.strictObject({
  token: z.string().regex(/^[A-Za-z0-9-]{16,64}$/),
  content: z.record(z.string(), z.unknown()),
})

export type PostThemaPreviewBody = z.infer<typeof PostThemaPreviewSchema>
export type PostThemaThemeBody = z.infer<typeof PostThemaThemeSchema>
export type PostThemaContentBody = z.infer<typeof PostThemaContentSchema>
export type PostThemaSettingsBody = z.infer<typeof PostThemaSettingsSchema>
