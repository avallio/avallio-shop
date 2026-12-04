import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const isProduction = process.env.NODE_ENV === 'production'
const redisUrl = process.env.REDIS_URL
const hasS3Config = Boolean(
  process.env.S3_BUCKET &&
  process.env.S3_ACCESS_KEY_ID &&
  process.env.S3_SECRET_ACCESS_KEY
)

// Em produção ativa Redis e S3 apenas quando as variáveis estão configuradas, evitando falha no boot.
// Mercado Pago (Pix e cartão). Só é registrado quando as credenciais existem, para o boot não falhar sem elas.
const mercadoPagoModules = process.env.MERCADOPAGO_ACCESS_TOKEN
  ? [
    {
      resolve: '@medusajs/medusa/payment',
      options: {
        providers: [
          {
            resolve: './src/modules/mercadopago',
            id: 'mercadopago',
            options: {
              accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
              webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
            },
          },
        ],
      },
    },
  ]
  : []

const productionModules = [
  ...(isProduction && redisUrl ? [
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
  ] : []),
  ...(isProduction && hasS3Config ? [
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
  ] : []),
]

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
      plugins: [
        {
          // O menu lateral do Avallio não tem separador; a linha acima de Inicial é desenhada aqui.
          name: 'sidebar-divider',
          transformIndexHtml: () => [
            {
              // Tela de login: mantém a página oculta até o layout ficar pronto, evitando o piscar da tela de carregamento.
              tag: 'style',
              injectTo: 'head',
              children: `
                html.avallio-login-pending #medusa { visibility: hidden; }
              `,
            },
            {
              tag: 'script',
              injectTo: 'head',
              children: `
                if (location.pathname.indexOf('/login') !== -1) {
                  document.documentElement.classList.add('avallio-login-pending')
                  setTimeout(() => document.documentElement.classList.remove('avallio-login-pending'), 4000)
                }
              `,
            },
            {
              tag: 'style',
              injectTo: 'head',
              children: `
                a[href="/inicial"] { position: relative; margin-top: 12px; }
                a[href="/inicial"]::before {
                  content: ""; position: absolute; left: 0; right: 0; top: -7px;
                  height: 1px; background: var(--border-base, #e4e4e7);
                }
                /* Tela de login: o logo padrão vira o logo da Avallio (preto no tema claro, branco no escuro). */
                .min-h-dvh svg.rounded-\\[10px\\] { display: none; }
                .min-h-dvh div:has(> svg.rounded-\\[10px\\]) {
                  width: 100%; height: 100%; border-radius: 10px;
                  background: url(/static/avallio-logo-light.png) center / cover no-repeat;
                }
                html.dark .min-h-dvh div:has(> svg.rounded-\\[10px\\]) {
                  background-image: url(/static/avallio-logo-dark.png);
                }
                /* Tela de login em duas colunas (layout Login 03): painel lateral com linhas animadas e o formulário à direita. */
                @media (min-width: 1024px) {
                  .min-h-dvh:has(input[type="password"]) { position: relative; display: grid !important; grid-template-columns: 1fr 1fr; }
                  .min-h-dvh:has(input[type="password"]) > div:first-child { grid-column: 2; grid-row: 1; justify-self: center; align-self: center; }
                  .min-h-dvh:has(input[type="password"])::after {
                    content: ""; position: absolute; left: 2.5rem; bottom: 2.5rem; z-index: 1;
                    width: 8.5rem; height: 2.3rem; background: url(/static/avallio-wordmark.webp) left center / contain no-repeat;
                  }
                  html.dark .min-h-dvh:has(input[type="password"])::after { background-image: url(/static/avallio-wordmark-white.webp); }
                  .avallio-login-aside {
                    position: relative; grid-column: 1; grid-row: 1; min-height: 100dvh; overflow: hidden;
                    border-right: 1px solid var(--border-base, #e4e4e7); background: var(--bg-subtle, #f9fafb); color: #71717a;
                  }
                  .avallio-login-aside svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: scaleY(-1); }
                  .avallio-login-aside::after {
                    content: ""; position: absolute; inset: 0; pointer-events: none;
                    background: linear-gradient(to bottom, transparent, transparent, var(--bg-subtle, #f9fafb));
                  }
                  .avallio-login-aside path { stroke-dasharray: 0.3 0.7; animation: avallio-path-flow linear infinite; }
                  .avallio-login-verse {
                    position: absolute; left: 2.5rem; right: 2.5rem; top: 2.5rem; z-index: 2; max-width: 26rem;
                    color: #27272a;
                  }
                  .avallio-login-verse p { font-size: 1rem; line-height: 1.6; font-style: italic; }
                  .avallio-login-verse small {
                    display: block; margin-top: 0.75rem; font-size: 0.75rem; font-weight: 600;
                    letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.7;
                  }
                  html.dark .avallio-login-verse { color: #e4e4e7; }
                }
                @media (max-width: 1023px) {
                    .min-h-dvh:has(input[type="password"]) { flex-direction: column; }
                    .min-h-dvh:has(input[type="password"])::after { display: none; }
                    .avallio-login-aside { order: -1; position: relative; width: 100%; background: transparent; }
                    .avallio-login-aside svg, .avallio-login-aside::after { display: none; }
                    .avallio-login-verse { position: static; max-width: 22rem; margin: 2rem auto 0; padding: 0 1rem; text-align: center; }
                    .avallio-login-verse small { margin-top: 0.5rem; }
                  }
                html.dark .avallio-login-aside { color: #a1a1aa; }
                @keyframes avallio-path-flow {
                  from { stroke-dashoffset: 0; }
                  to { stroke-dashoffset: -1; }
                }
                @media (prefers-reduced-motion: reduce) {
                  .avallio-login-aside path { animation: none; }
                }
                /* Menu lateral: o avatar da loja (letra inicial) vira o mesmo logo. */
                aside .h-6.w-6.rounded-md { background: url(/static/avallio-logo-light.png) center / cover no-repeat; }
                aside .h-6.w-6.rounded-md > span { display: none; }
                html.dark aside .h-6.w-6.rounded-md { background-image: url(/static/avallio-logo-dark.png); }
                /* Listas com filtro: o botão "Adicionar filtro" fica logo à esquerda da busca. */
                div.items-start.justify-between:has(#filters_menu_trigger) { justify-content: flex-end; }
                div.items-start.justify-between:has(#filters_menu_trigger) > div:first-child { width: auto; max-width: none; }
              `,
            },
            {
              // Aviso de venda nova (toast, som e notificação do sistema) em todas as telas do admin.
              tag: 'script',
              attrs: { src: '/static/venda-notificacao.js', defer: true },
              injectTo: 'body',
            },
            {
              // O painel define o título de cada tela com " - Medusa"; troca por Avallio em todas elas.
              tag: 'script',
              injectTo: 'body',
              children: `
                const fixTitle = () => {
                  if (document.title.includes('Medusa')) document.title = document.title.replace(/Medusa/g, 'Avallio')
                }
                new MutationObserver(fixTitle).observe(document.head, { childList: true, subtree: true, characterData: true })
                fixTitle()
                // Textos visiveis do painel (ex.: "Welcome to Medusa") viram Avallio sem varrer o DOM inteiro a cada mutacao.
                const replaceInNode = (root) => {
                  if (!root) return
                  if (root.nodeType === Node.TEXT_NODE) {
                    const parent = root.parentElement
                    if (parent && parent.closest('script, style, input, textarea, [contenteditable]')) return
                    if (root.nodeValue && root.nodeValue.includes('Medusa')) {
                      root.nodeValue = root.nodeValue.replace(/Medusa/g, 'Avallio')
                    }
                    return
                  }
                  if (root.nodeType !== Node.ELEMENT_NODE) return
                  if (root.closest && root.closest('script, style, input, textarea, [contenteditable]')) return
                  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
                  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    if (node.parentElement && node.parentElement.closest('script, style, input, textarea, [contenteditable]')) continue
                    if (node.nodeValue && node.nodeValue.includes('Medusa')) {
                      node.nodeValue = node.nodeValue.replace(/Medusa/g, 'Avallio')
                    }
                  }
                }
                let pendingNodes = new Set()
                let scheduled = false
                const flushNodes = () => {
                  scheduled = false
                  pendingNodes.forEach(replaceInNode)
                  pendingNodes.clear()
                }
                new MutationObserver((mutations) => {
                  for (const m of mutations) {
                    if (m.type === 'characterData') pendingNodes.add(m.target)
                    else m.addedNodes.forEach((n) => pendingNodes.add(n))
                  }
                  if (!scheduled && pendingNodes.size > 0) {
                    scheduled = true
                    requestAnimationFrame(flushNodes)
                  }
                }).observe(document.body, { childList: true, subtree: true, characterData: true })
                replaceInNode(document.body)
              `,
            },
            {
              // Tela de login: monta o painel lateral com as linhas animadas (mesmo traçado do layout Login 03).
              tag: 'script',
              injectTo: 'body',
              children: `
                (() => {
                  const NS = 'http://www.w3.org/2000/svg'
                  const jitter = (i) => { const v = Math.sin(i + 1) * 10000; return v - Math.floor(v) }
                  const svgFor = (p) => {
                    const svg = document.createElementNS(NS, 'svg')
                    svg.setAttribute('viewBox', '0 0 696 316')
                    svg.setAttribute('fill', 'none')
                    svg.setAttribute('aria-hidden', 'true')
                    for (let i = 0; i < 36; i++) {
                      const a = 380 - i * 5 * p, b = 189 + i * 6, c = 312 - i * 5 * p, e = 216 - i * 6
                      const g = 152 - i * 5 * p, h = 343 - i * 6, k = 616 - i * 5 * p, l = 470 - i * 6
                      const m = 684 - i * 5 * p, n = 875 - i * 6
                      const d = 'M-' + a + ' -' + b + 'C-' + a + ' -' + b + ' -' + c + ' ' + e + ' ' + g + ' ' + h + 'C' + k + ' ' + l + ' ' + m + ' ' + n + ' ' + m + ' ' + n
                      const path = document.createElementNS(NS, 'path')
                      path.setAttribute('d', d)
                      path.setAttribute('pathLength', '1')
                      path.setAttribute('stroke', 'currentColor')
                      path.setAttribute('stroke-width', String(0.5 + i * 0.03))
                      path.setAttribute('stroke-opacity', String(Math.min(0.1 + i * 0.03, 1)))
                      path.style.animationDuration = (20 + jitter(i) * 10) + 's'
                      svg.appendChild(path)
                    }
                    return svg
                  }
                  const verses = [
                    ['Os pensamentos do diligente tendem somente à abundância; mas os de todo apressado, somente à penúria.', 'Provérbios 21:5'],
                    ['Prepara de fora a tua obra, e arranja-a no campo; depois, edifica a tua casa.', 'Provérbios 24:27'],
                    ['Pois qual de vós, querendo edificar uma torre, não se assenta primeiro a fazer as contas dos gastos, para ver se tem com que a acabar?', 'Lucas 14:28'],
                    ['A mão remissa empobrece, mas a mão dos diligentes enriquece.', 'Provérbios 10:4'],
                    ['A alma do preguiçoso deseja, e nada tem; mas a alma dos diligentes será farta.', 'Provérbios 13:4'],
                    ['Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor, e não para homens.', 'Colossenses 3:23'],
                    ['Quem é fiel no mínimo também é fiel no muito; e quem é injusto no mínimo também é injusto no muito.', 'Lucas 16:10'],
                    ['Muito bem, servo bom e fiel; sobre o pouco foste fiel, sobre o muito te colocarei; entra no gozo do teu senhor.', 'Mateus 25:21'],
                    ['Porque o amor do dinheiro é raiz de toda espécie de males; e nessa cobiça alguns se desviaram da fé.', '1 Timóteo 6:10'],
                    ['Há tesouro precioso e azeite na casa do sábio, mas o homem insensato tudo devora.', 'Provérbios 21:20'],
                  ]
                  const mountVerse = (aside) => {
                    const box = document.createElement('div')
                    box.className = 'avallio-login-verse'
                    const quote = document.createElement('p')
                    const source = document.createElement('small')
                    box.append(quote, source)
                    // Um versículo por sessão de login, sorteado a cada carregamento da tela.
                    const item = verses[Math.floor(Math.random() * verses.length)]
                    quote.textContent = '“' + item[0] + '”'
                    source.textContent = item[1]
                    aside.appendChild(box)
                  }
                  const build = () => {
                    if (location.pathname.indexOf('/login') === -1) document.documentElement.classList.remove('avallio-login-pending')
                    const root = document.querySelector('.min-h-dvh')
                    const isLogin = root && root.querySelector('input[type="password"]')
                    const existing = document.querySelector('.avallio-login-aside')
                    if (!isLogin) { if (existing) existing.remove(); return }
                    if (existing && existing.parentElement === root) return
                    const aside = document.createElement('div')
                    aside.className = 'avallio-login-aside'
                    aside.setAttribute('aria-hidden', 'true')
                    aside.appendChild(svgFor(1))
                    aside.appendChild(svgFor(-1))
                    mountVerse(aside)
                    root.appendChild(aside)
                    document.documentElement.classList.remove('avallio-login-pending')
                  }
                  let queued = false
                  new MutationObserver(() => {
                    if (queued) return
                    queued = true
                    setTimeout(() => { queued = false; build() }, 0)
                  }).observe(document.body, { childList: true, subtree: true })
                  build()
                })()
              `,
            },
          ],
        },
      ],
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
    ...mercadoPagoModules,
    ...productionModules,
  ],
})
