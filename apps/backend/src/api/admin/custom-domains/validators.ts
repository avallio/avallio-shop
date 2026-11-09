import { z } from "@medusajs/framework/zod"

export const PostCustomDomainSchema = z.object({
  domain: z.string().min(3).max(253),
})

export type PostCustomDomainBody = z.infer<typeof PostCustomDomainSchema>
