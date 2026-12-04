// Aviso de venda nova no admin: toast de vidro no canto superior direito, som e notificação do sistema (sem som).
(function () {
  if (window.__avallioVendas) return
  window.__avallioVendas = true

  const INTERVALO_MS = 10000
  const TEMPO_NA_TELA_MS = 10000
  const SOM_URL = '/static/money.mp3'
  const ICONE_URL = '/static/avallio-icon.png'

  const audio = new Audio(SOM_URL)
  let somPendente = false
  let avisoPermissaoFeito = false
  let nomeLoja = null
  let pedidosVistos = null

  const estilo = document.createElement('style')
  estilo.textContent = `
    #avallio-vendas {
      --av-fundo: rgba(255, 255, 255, 0.6);
      --av-borda: rgba(255, 255, 255, 0.7);
      --av-texto: #1d1d1f;
      --av-secundario: rgba(0, 0, 0, 0.55);
      --av-botao: rgba(0, 0, 0, 0.08);
      --av-botao-hover: rgba(0, 0, 0, 0.16);
      position: fixed; top: 16px; right: 16px; z-index: 9999;
      display: flex; flex-direction: column; align-items: flex-end; gap: 10px;
      width: min(380px, calc(100vw - 32px)); pointer-events: none;
    }
    @media (prefers-color-scheme: dark) {
      html:not(.light) #avallio-vendas {
        --av-fundo: rgba(38, 38, 42, 0.6); --av-borda: rgba(255, 255, 255, 0.14);
        --av-texto: #f5f5f7; --av-secundario: rgba(255, 255, 255, 0.6);
        --av-botao: rgba(255, 255, 255, 0.12); --av-botao-hover: rgba(255, 255, 255, 0.22);
      }
    }
    html.dark #avallio-vendas {
      --av-fundo: rgba(38, 38, 42, 0.6); --av-borda: rgba(255, 255, 255, 0.14);
      --av-texto: #f5f5f7; --av-secundario: rgba(255, 255, 255, 0.6);
      --av-botao: rgba(255, 255, 255, 0.12); --av-botao-hover: rgba(255, 255, 255, 0.22);
    }
    .avallio-venda {
      pointer-events: auto; box-sizing: border-box; width: 100%;
      display: flex; align-items: flex-start; gap: 12px; padding: 14px;
      border-radius: 18px; border: 1px solid var(--av-borda); background: var(--av-fundo);
      -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.5);
      color: var(--av-texto); font-size: 14px; line-height: 1.4;
      opacity: 0; transform: translate(48px, -48px) scale(0.92);
      transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.35s ease;
    }
    .avallio-venda.is-visivel { opacity: 1; transform: none; }
    .avallio-venda.is-saindo { opacity: 0; transform: translate(48px, -24px) scale(0.96); transition: transform 0.3s ease, opacity 0.25s ease; }
    .avallio-venda-icone { width: 36px; height: 36px; flex-shrink: 0; border-radius: 10px; object-fit: cover; }
    .avallio-venda-corpo { flex: 1; min-width: 0; }
    .avallio-venda-topo { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 2px; font-weight: 600; }
    .avallio-venda-topo span { font-size: 12px; font-weight: 400; color: var(--av-secundario); }
    .avallio-venda p { margin: 0; }
    .avallio-venda-excluir {
      flex-shrink: 0; display: grid; place-items: center; width: 24px; height: 24px;
      border: 0; border-radius: 999px; background: var(--av-botao); color: var(--av-texto);
      font-size: 16px; line-height: 1; cursor: pointer;
    }
    .avallio-venda-excluir:hover { background: var(--av-botao-hover); }
  `
  document.head.appendChild(estilo)

  const container = document.createElement('div')
  container.id = 'avallio-vendas'
  document.body.appendChild(container)

  const formatarValor = (valor, moeda) => {
    try {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: (moeda || 'BRL').toUpperCase() }).format(valor)
    } catch (e) {
      return `${valor} ${moeda || ''}`.trim()
    }
  }

  const tocarSom = () => {
    audio.currentTime = 0
    audio.play().then(() => { somPendente = false }).catch(() => { somPendente = true })
  }

  const avisoSistema = (pedido) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    new Notification('Nova venda', {
      body: `Saiu uma venda na sua loja ${nomeLoja || 'Avallio'}: pedido #${pedido.display_id}.`,
      icon: ICONE_URL,
      silent: true,
      tag: pedido.id,
    })
  }

  const remover = (toast) => {
    toast.classList.add('is-saindo')
    setTimeout(() => toast.remove(), 300)
  }

  const mostrarToast = (pedido) => {
    const toast = document.createElement('div')
    toast.className = 'avallio-venda'
    toast.innerHTML = `
      <img class="avallio-venda-icone" src="${ICONE_URL}" alt="">
      <div class="avallio-venda-corpo">
        <div class="avallio-venda-topo"><strong>Nova venda</strong><span>agora</span></div>
        <p>Você vendeu algo no valor <b>${formatarValor(pedido.total, pedido.currency_code)}</b> em sua loja <b class="avallio-venda-loja"></b>.</p>
      </div>
      <button type="button" class="avallio-venda-excluir" aria-label="Excluir notificação" title="Excluir">×</button>
    `
    toast.querySelector('.avallio-venda-loja').textContent = nomeLoja || 'sua loja'

    let timer
    const iniciarTimer = () => { timer = setTimeout(() => remover(toast), TEMPO_NA_TELA_MS) }
    toast.addEventListener('mouseenter', () => clearTimeout(timer))
    toast.addEventListener('mouseleave', iniciarTimer)
    toast.querySelector('.avallio-venda-excluir').addEventListener('click', () => {
      clearTimeout(timer)
      remover(toast)
    })
    iniciarTimer()

    container.prepend(toast)
    while (container.children.length > 4) container.lastElementChild.remove()
    requestAnimationFrame(() => toast.classList.add('is-visivel'))
  }

  const notificar = (pedido) => {
    mostrarToast(pedido)
    avisoSistema(pedido)
    tocarSom()
  }

  const buscarJson = async (caminho) => {
    const res = await fetch(caminho, { credentials: 'include' })
    if (!res.ok) return null
    return res.json()
  }

  const estaEmTelaPublica = () => {
    const p = window.location.pathname || ''
    return p.includes('/login') || p.includes('/invite') || p.includes('/reset-password')
  }

  // Na primeira leitura só guarda os pedidos existentes; avisa apenas os que chegarem depois.
  const verificarPedidos = async () => {
    if (document.hidden || estaEmTelaPublica()) return
    try {
      if (!nomeLoja) {
        const lojaRes = await buscarJson('/admin/stores?limit=1&fields=name')
        nomeLoja = lojaRes?.stores?.[0]?.name || null
      }
      const pedidosRes = await buscarJson('/admin/orders?limit=10&order=-created_at&fields=id,status,display_id,created_at,total,currency_code')
      const orders = pedidosRes?.orders
      if (!Array.isArray(orders)) return
      if (!pedidosVistos) {
        pedidosVistos = new Set(orders.map((p) => p.id))
        return
      }
      orders.filter((p) => !pedidosVistos.has(p.id)).reverse().forEach((p) => {
        pedidosVistos.add(p.id)
        notificar(p)
      })
    } catch (e) {
      // Sem sessão no admin ou sem conexão: tenta de novo no próximo ciclo.
    }
  }

  // Navegadores só liberam som e notificação depois de um clique ou tecla na página.
  const aoInteragir = () => {
    if ('Notification' in window && Notification.permission === 'default' && !avisoPermissaoFeito) {
      avisoPermissaoFeito = true
      Notification.requestPermission()
    }
    if (somPendente) tocarSom()
  }
  document.addEventListener('pointerdown', aoInteragir)
  document.addEventListener('keydown', aoInteragir)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) verificarPedidos()
  })

  verificarPedidos()
  setInterval(verificarPedidos, INTERVALO_MS)
})()
