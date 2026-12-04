import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from '@medusajs/framework/http'
import { PostCheckoutSettingsSchema } from './admin/checkout/settings/validators'
import { PostProductImportSchema } from './admin/produtos-importacao/validators'
import { PostCustomDomainSchema } from './admin/custom-domains/validators'
import {
  PostThemaContentSchema,
  PostThemaPageSchema,
  PostThemaPreviewSchema,
  PostThemaRenameSchema,
  PostThemaSettingsSchema,
  PostThemaThemeSchema,
} from './admin/thema/validators'

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    // Logos em data URL e backups inteiros passam do limite padrão de 100 KB.
    // 5 MB é o mesmo teto de BACKUP_MAX_BYTES na tela de backup.
    {
      methods: ['POST'],
      matcher: '/admin/checkout/settings',
      bodyParser: { sizeLimit: '5mb' },
      middlewares: [validateAndTransformBody(PostCheckoutSettingsSchema)],
    },
    // Módulo Thema. A importação manda o tema inteiro, por isso o mesmo teto do conteúdo.
    {
      methods: ['POST'],
      matcher: '/admin/thema/themes',
      bodyParser: { sizeLimit: '5mb' },
      middlewares: [validateAndTransformBody(PostThemaThemeSchema)],
    },
    // O conteúdo de um tema pode ter logos e CSS grandes. 5 MB é o mesmo teto do checkout.
    {
      methods: ['POST'],
      matcher: '/admin/thema/themes/:id/content',
      bodyParser: { sizeLimit: '5mb' },
      middlewares: [validateAndTransformBody(PostThemaContentSchema)],
    },
    {
      methods: ['POST'],
      matcher: '/admin/thema/themes/:id/rename',
      middlewares: [validateAndTransformBody(PostThemaRenameSchema)],
    },
    {
      methods: ['POST'],
      matcher: '/admin/thema/pages',
      middlewares: [validateAndTransformBody(PostThemaPageSchema)],
    },
    {
      methods: ['POST'],
      matcher: '/admin/thema/settings',
      middlewares: [validateAndTransformBody(PostThemaSettingsSchema)],
    },
    // Rascunho que a vitrine desenha dentro do editor: mesmo teto do conteúdo.
    {
      methods: ['POST'],
      matcher: '/admin/thema/preview',
      bodyParser: { sizeLimit: '5mb' },
      middlewares: [validateAndTransformBody(PostThemaPreviewSchema)],
    },
    // Planilha de produtos: 500 linhas com textos longos passam do limite padrão de 100 KB.
    {
      methods: ['POST'],
      matcher: '/admin/produtos-importacao',
      bodyParser: { sizeLimit: '5mb' },
      middlewares: [validateAndTransformBody(PostProductImportSchema)],
    },
    {
      methods: ['POST'],
      matcher: '/admin/custom-domains',
      middlewares: [validateAndTransformBody(PostCustomDomainSchema)],
    },
  ],
})
