import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const isProduction = process.env.NODE_ENV === 'production'
const redisUrl = process.env.REDIS_URL

// In development the defaults (in-memory event bus, workflows and local files) are used.
const productionModules = isProduction ? [
  {
    resolve: '@medusajs/medusa/cache-redis',
    options: { redisUrl },
  },
  {
    resolve: '@medusajs/medusa/event-bus-redis',
    options: { redisUrl },
  },
  {
    resolve: '@medusajs/medusa/workflow-engine-redis',
    options: { redis: { url: redisUrl } },
  },
  {
    resolve: '@medusajs/medusa/locking',
    options: {
      providers: [
        {
          id: 'locking-redis',
          resolve: '@medusajs/medusa/locking-redis',
          is_default: true,
          options: { redisUrl },
        },
      ],
    },
  },
  {
    resolve: '@medusajs/medusa/file',
    options: {
      providers: [
        {
          id: 's3',
          resolve: '@medusajs/medusa/file-s3',
          options: {
            file_url: process.env.S3_FILE_URL,
            access_key_id: process.env.S3_ACCESS_KEY_ID,
            secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
            region: process.env.S3_REGION,
            bucket: process.env.S3_BUCKET,
            endpoint: process.env.S3_ENDPOINT,
            additional_client_config: { forcePathStyle: true },
          },
        },
      ],
    },
  },
] : []

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    ...(isProduction ? {
      redisUrl,
      cookieOptions: { secure: process.env.COOKIE_SECURE !== 'false' },
    } : {}),
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  featureFlags: {
    translation: true,
  },
  admin: {
    vite: () => ({
      define: {
        // Endereço da vitrine, para o editor de temas mostrar a loja de verdade na pré-visualização.
        __STOREFRONT_URL__: JSON.stringify(
          process.env.STOREFRONT_URL || process.env.STORE_CORS?.split(',')[0]?.trim() || ''
        ),
      },
    }),
  },
  modules: [
    { resolve: '@medusajs/medusa/translation' },
    { resolve: './src/modules/checkout-settings' },
    { resolve: './src/modules/thema' },
    { resolve: './src/modules/custom-domain' },
    ...productionModules,
  ],
})
