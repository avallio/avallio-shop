// Conteúdo inicial do tema "Medusa": a vitrine original da loja, com as mesmas seções editáveis. Os valores de cor aqui são dados do tema, não da interface.
import { TEMPLATES } from "./templates";
import { DEFAULT_COPY, SETTINGS_GROUPS, defaultsFor } from "./schema";
import { createBlock, createSection } from "./ops";
import type { Block, ColorScheme, Section, ThemeContent, Values } from "./types";

const SCHEMES: ColorScheme[] = [
  { id: "claro", name: "Claro", bg: "#ffffff", text: "#111111", accent: "#2f5bea", buttonBg: "#111111", buttonText: "#ffffff" },
  { id: "escuro", name: "Escuro", bg: "#101114", text: "#f4f4f4", accent: "#aef380", buttonBg: "#f4f4f4", buttonText: "#101114" },
  { id: "suave", name: "Suave", bg: "#fafafa", text: "#111827", accent: "#111827", buttonBg: "#111827", buttonText: "#ffffff" },
];

/** Gera ids previsíveis para o conteúdo inicial. Os ids novos criados no editor usam UUID. */
function counter(prefix: string) {
  let n = 0;
  return () => `${prefix}-${++n}`;
}

function withSettings<T extends Section | Block>(node: T, patch: Values): T {
  return { ...node, settings: { ...node.settings, ...patch } };
}

export function buildSeedContent(): ThemeContent {
  const id = counter("n");

  // A loja original não tem faixa de avisos: ela existe no tema, mas começa oculta.
  const announcement = createSection("announcement-bar", id(), id);
  announcement.hidden = true;
  announcement.blocks = [
    withSettings(createBlock("announcement", id()), { text: "Ofertas da temporada com até 25% de desconto" }),
  ];

  // Cabeçalho da loja original: nome à esquerda, busca e carrinho, sem links de menu.
  const header = createSection("header", id(), id);
  header.settings = { ...header.settings, logoPosition: "center" };

  // Início da loja original: título, frase de boas-vindas e, em seguida, uma faixa por coleção.
  const hero = createSection("slideshow", id(), id);
  hero.blocks = [
    withSettings(createBlock("slide", id()), {
      mediaType: "color",
      scheme: "suave",
      heading: "Avallio Shop",
      headingSize: "small",
      body: "Bem-vindo à nossa loja",
      buttonLabel: "",
      buttonLink: "",
      align: "center",
    }),
  ];
  hero.settings = { ...hero.settings, height: "large", autoplay: false, width: "full", paddingTop: 0, paddingBottom: 0 };

  const collectionRail = withSettings(createSection("featured-collection", id(), id), {
    heading: "",
    collection: "all",
    count: 4,
    price: true,
  });

  const collections = { ...withSettings(createSection("collection-list", id(), id), { heading: "Compre por coleção" }), hidden: true };
  const richText = { ...createSection("rich-text", id(), id), hidden: true };
  const imageText = { ...createSection("image-with-text", id(), id), hidden: true };

  const icons = createSection("icons-with-text", id(), id);
  icons.hidden = true;
  icons.blocks = [
    withSettings(createBlock("icon-item", id()), { icon: "truck", title: "Entrega para todo o país", text: "Acompanhe cada etapa do pedido." }),
    withSettings(createBlock("icon-item", id()), { icon: "shield", title: "Compra protegida", text: "Pagamento com criptografia." }),
    withSettings(createBlock("icon-item", id()), { icon: "return", title: "Troca em 7 dias", text: "Sem burocracia para devolver." }),
  ];
  icons.settings = { ...icons.settings, scheme: "suave" };

  // Rodapé da loja original: nome da loja, sem links de exemplo.
  const footer = createSection("footer", id(), id);
  footer.settings = { ...footer.settings, scheme: "claro", copyright: "" };

  const templates: Record<string, Section[]> = {};
  for (const t of TEMPLATES) {
    if (t.key === "index") {
      templates.index = [hero, collectionRail, collections, richText, imageText, icons];
    } else {
      templates[t.key] = [withSettings(createSection("main-content", id(), id), { heading: t.label })];
    }
  }

  const settings: Values = {};
  for (const g of SETTINGS_GROUPS) Object.assign(settings, defaultsFor(g.fields));
  settings.storeName = "Avallio Shop";
  settings.headingWeight = "normal";

  return {
    version: 1,
    header: [announcement, header],
    footer: [footer],
    templates,
    settings,
    colorSchemes: SCHEMES,
    copy: { ...DEFAULT_COPY },
  };
}

/** Tema "Avallio": a página inicial completa da loja (hero, benefícios, categorias, produtos, banners, história, avaliações, FAQ e newsletter). */
export function buildAvallioContent(): ThemeContent {
  const id = counter("av");

  const announcement = createSection("announcement-bar", id(), id);
  announcement.blocks = [
    withSettings(createBlock("announcement", id()), { text: "Frete grátis para todo o Brasil", link: "/store" }),
    withSettings(createBlock("announcement", id()), { text: "Troca fácil em até 7 dias", link: "/returns" }),
  ];
  announcement.settings = { ...announcement.settings, scheme: "escuro", paddingTop: 8, paddingBottom: 8 };

  const header = createSection("header", id(), id);
  header.settings = { ...header.settings, logoPosition: "center", search: true, sticky: true };
  header.blocks = [
    withSettings(createBlock("menu-link", id()), { label: "Início", link: "/" }),
    withSettings(createBlock("menu-link", id()), { label: "Produtos", link: "/store" }),
    withSettings(createBlock("menu-link", id()), { label: "Contato", link: "/contact" }),
  ];

  const hero = withSettings(createSection("hero", id(), id), { scheme: "suave", width: "full", paddingTop: 0, paddingBottom: 0, divider: 1 });

  const benefits = createSection("icons-with-text", id(), id);
  benefits.blocks = [
    withSettings(createBlock("icon-item", id()), { icon: "truck", title: "Frete grátis", text: "Em todos os pedidos, para todo o Brasil." }),
    withSettings(createBlock("icon-item", id()), { icon: "shield", title: "Compra segura", text: "Pagamento criptografado, sempre." }),
    withSettings(createBlock("icon-item", id()), { icon: "return", title: "Troca fácil", text: "7 dias para trocar ou devolver." }),
    withSettings(createBlock("icon-item", id()), { icon: "headset", title: "Atendimento humano", text: "Pessoas de verdade, todos os dias." }),
  ];
  benefits.settings = { ...benefits.settings, paddingTop: 40, paddingBottom: 40 };

  const categories = withSettings(createSection("category-list", id(), id), { paddingTop: 64, paddingBottom: 64, divider: 0 });
  const arrivals = withSettings(createSection("product-grid", id(), id), { heading: "Novidades", source: "latest", count: 8, paddingTop: 64, paddingBottom: 48 });

  const banners = createSection("banner-pair", id(), id);
  banners.blocks = [
    withSettings(createBlock("banner", id()), { image: "product:1" }),
    withSettings(createBlock("banner", id()), {
      image: "product:2",
      eyebrow: "Melhor custo-benefício",
      heading: "Básicos do dia a dia",
      text: "As peças que você escolhe toda manhã.",
      buttonLabel: "Ver básicos",
    }),
  ];
  banners.settings = { ...banners.settings, paddingTop: 0, paddingBottom: 64, divider: 0 };

  const bestSellers = withSettings(createSection("product-grid", id(), id), {
    heading: "Mais vendidos",
    subheading: "Os favoritos dos clientes nesta temporada.",
    source: "title",
    count: 4,
    scheme: "suave",
    paddingTop: 64,
    paddingBottom: 64,
  });

  const story = withSettings(createSection("image-with-text", id(), id), {
    image: "product:1",
    side: "left",
    eyebrow: "Nossa história",
    heading: "Menos peças, melhor feitas",
    body:
      "A Avallio nasceu de uma ideia simples: um guarda-roupa de essenciais que duram. Escolhemos tecidos de qualidade, cortamos com folga e finalizamos à mão, para que cada peça fique melhor com o tempo.\nTodo pedido sai do Brasil com entrega neutra em carbono e embalagem sem plástico.",
    buttonLabel: "Conheça a coleção",
    buttonLink: "/store",
    paddingTop: 64,
    paddingBottom: 64,
  });

  const reviews = createSection("testimonials", id(), id);
  reviews.blocks = [
    withSettings(createBlock("review", id()), { name: "Mariana S.", city: "São Paulo, SP", text: "O moletom é incrivelmente macio e o caimento é perfeito. Já pedi o segundo." }),
    withSettings(createBlock("review", id()), { name: "Rafael T.", city: "Curitiba, PR", text: "Entrega rápida e embalagem linda. A qualidade é muito acima do preço." }),
    withSettings(createBlock("review", id()), { name: "Camila R.", city: "Belo Horizonte, MG", text: "Troquei o tamanho sem burocracia. Atendimento ótimo e produtos ótimos." }),
  ];
  reviews.settings = { ...reviews.settings, paddingTop: 64, paddingBottom: 64 };

  const faq = createSection("faq", id(), id);
  faq.blocks = [
    withSettings(createBlock("faq-item", id()), { question: "Quanto tempo leva a entrega?", answer: "Os pedidos são despachados em até 1 dia útil. A entrega leva de 2 a 7 dias úteis, conforme a região." }),
    withSettings(createBlock("faq-item", id()), { question: "Posso trocar ou devolver um produto?", answer: "Sim. Você tem 7 dias após a entrega para pedir troca ou devolução, sem custo." }),
    withSettings(createBlock("faq-item", id()), { question: "Quais formas de pagamento vocês aceitam?", answer: "Pix, cartão de crédito em até 6x e boleto bancário." }),
    withSettings(createBlock("faq-item", id()), { question: "Como escolho meu tamanho?", answer: "Cada página de produto tem um guia de medidas. Na dúvida, nosso atendimento ajuda você a escolher." }),
  ];
  faq.settings = { ...faq.settings, scheme: "suave", paddingTop: 64, paddingBottom: 64 };

  const newsletter = withSettings(createSection("newsletter", id(), id), {
    heading: "Ganhe 10% na primeira compra",
    subheading: "Cadastre-se para saber de lançamentos e ofertas exclusivas em primeira mão.",
    buttonLabel: "Inscrever-se",
    thanks: "Obrigado! Confira o cupom na sua caixa de entrada.",
    paddingTop: 64,
    paddingBottom: 64,
  });

  const footer = createSection("footer", id(), id);
  footer.settings = { ...footer.settings, scheme: "claro", copyright: "© 2026 Avallio Shop. Todos os direitos reservados.", paddingTop: 48, paddingBottom: 32 };
  footer.blocks = [
    withSettings(createBlock("footer-link", id()), { label: "Todos os produtos", link: "/store", column: "Loja" }),
    withSettings(createBlock("footer-link", id()), { label: "Buscar", link: "/search", column: "Loja" }),
    withSettings(createBlock("footer-link", id()), { label: "Informações de entrega", link: "/shipping", column: "Atendimento" }),
    withSettings(createBlock("footer-link", id()), { label: "Política de devolução", link: "/returns", column: "Atendimento" }),
    withSettings(createBlock("footer-link", id()), { label: "Termos de serviço", link: "/terms", column: "Atendimento" }),
    withSettings(createBlock("footer-link", id()), { label: "Política de privacidade", link: "/privacy", column: "Atendimento" }),
    withSettings(createBlock("footer-link", id()), { label: "Contato", link: "/contact", column: "Atendimento" }),
  ];

  const templates: Record<string, Section[]> = {};
  for (const t of TEMPLATES) {
    if (t.key === "index") {
      templates.index = [hero, benefits, categories, arrivals, banners, bestSellers, story, reviews, faq, newsletter];
    } else {
      templates[t.key] = [withSettings(createSection("main-content", id(), id), { heading: t.label })];
    }
  }

  const settings: Values = {};
  for (const g of SETTINGS_GROUPS) Object.assign(settings, defaultsFor(g.fields));
  settings.storeName = "Avallio Shop";
  settings.pageWidth = 1440;
  settings.cornerRadius = 16;
  settings.buttonRadius = 6;

  return {
    version: 1,
    header: [announcement, header],
    footer: [footer],
    templates,
    settings,
    colorSchemes: [
      { id: "claro", name: "Claro", bg: "#ffffff", text: "#111111", accent: "#2f5bea", buttonBg: "#111111", buttonText: "#ffffff" },
      { id: "suave", name: "Suave", bg: "#f9fafb", text: "#111827", accent: "#111827", buttonBg: "#111111", buttonText: "#ffffff" },
      { id: "escuro", name: "Escuro", bg: "#111111", text: "#f4f4f5", accent: "#f4f4f5", buttonBg: "#ffffff", buttonText: "#111111" },
    ],
    copy: { ...DEFAULT_COPY },
  };
}

export function cloneContent(c: ThemeContent): ThemeContent {
  return structuredClone(c);
}
