// O que o tema declara: tipos de seção, tipos de bloco e grupos de configuração global.
// Rótulos e textos são escritos do zero para este produto.
import type { BlockDef, Field, Group, Option, SectionDef, SettingsGroupDef, Value, Values } from "./types";

const opt = (...pairs: [string, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }));

const text = (id: string, label: string, def = "", max = 120): Field => ({ kind: "text", id, label, default: def, max });
const textarea = (id: string, label: string, def = "", max = 400): Field => ({ kind: "textarea", id, label, default: def, max });
const richtext = (id: string, label: string, def = "", max = 800): Field => ({ kind: "richtext", id, label, default: def, max });
const link = (id: string, label: string, def = ""): Field => ({ kind: "link", id, label, default: def });
const select = (id: string, label: string, options: Option[], def: string): Field => ({ kind: "select", id, label, options, default: def });
const segmented = (id: string, label: string, options: Option[], def: string): Field => ({ kind: "segmented", id, label, options, default: def });
const slider = (id: string, label: string, min: number, max: number, unit: string, def: number, step = 1): Field => ({
  kind: "slider", id, label, min, max, step, unit, default: def,
});
const checkbox = (id: string, label: string, def: boolean): Field => ({ kind: "checkbox", id, label, default: def });
const colorScheme = (id: string, label: string, def: string): Field => ({ kind: "colorScheme", id, label, default: def });
const image = (id: string, label: string, def = "ph:blue"): Field => ({ kind: "image", id, label, default: def });
const logo = (id: string, label: string, maxSide = 600): Field => ({ kind: "logo", id, label, default: "", maxSide });
const heading = (id: string, label: string): Field => ({ kind: "heading", id, label });
const css = (): Field => ({ kind: "css", id: "css", label: "CSS personalizado", default: "", max: 2000 });

/** Fundos prontos e, para a loja de teste, a foto de um produto da própria loja (product:N = N-ésimo produto mais recente). */
export const IMAGE_PLACEHOLDERS: Option[] = opt(
  ["ph:blue", "Degradê azul"],
  ["ph:green", "Degradê verde"],
  ["ph:sand", "Degradê areia"],
  ["ph:dark", "Degradê escuro"],
  ["product:1", "Foto do produto 1"],
  ["product:2", "Foto do produto 2"],
  ["product:3", "Foto do produto 3"],
  ["product:4", "Foto do produto 4"],
  ["ph:none", "Sem imagem"],
);

/** Coleções da própria loja entram por "dynamic": o editor lista as da loja e o servidor confere cada uma ao salvar. */
export const COLLECTION_FIXED_OPTIONS: Option[] = opt(
  ["latest", "Mais recentes da loja"],
  ["all", "Todas as coleções (como a loja original)"],
);

const ICONS: Option[] = opt(
  ["truck", "Entrega"],
  ["shield", "Segurança"],
  ["headset", "Atendimento"],
  ["return", "Devolução"],
  ["star", "Destaque"],
  ["percent", "Desconto"],
  ["tag", "Oferta"],
  ["box", "Pacote"],
  ["chat", "Conversa"],
);

/** Campos de aparência que toda seção tem. */
function appearance(): Field[] {
  return [
    heading("h-appearance", "Aparência"),
    segmented("width", "Largura da seção", opt(["page", "Página"], ["full", "Total"]), "page"),
    colorScheme("scheme", "Esquema de cores", "claro"),
    slider("divider", "Espessura do divisor", 0, 5, "px", 1),
    heading("h-padding", "Preenchimento"),
    slider("paddingTop", "Parte superior", 0, 80, "px", 16),
    slider("paddingBottom", "Parte inferior", 0, 80, "px", 16),
    css(),
  ];
}

export const SECTION_DEFS: SectionDef[] = [
  {
    type: "announcement-bar",
    label: "Barra de avisos",
    description: "Faixa fina no topo que troca de aviso sozinha.",
    icon: "megaphone",
    allowedIn: ["header"],
    fields: [slider("interval", "Tempo para o próximo aviso", 2, 12, "s", 5), ...appearance()],
    blocks: { types: ["announcement"], max: 6 },
    defaultBlocks: ["announcement"],
  },
  {
    type: "header",
    label: "Cabeçalho",
    description: "Logo, menu e atalhos da loja.",
    icon: "panel-top",
    allowedIn: ["header"],
    fixed: true,
    fields: [
      segmented("logoPosition", "Posição do logo", opt(["left", "Esquerda"], ["center", "Centro"]), "center"),
      logo("logoImage", "Logo da loja"),
      checkbox("search", "Mostrar busca", true),
      checkbox("sticky", "Fixar no topo ao rolar", false),
      ...appearance(),
    ],
    blocks: { types: ["menu-link"], max: 8 },
    defaultBlocks: ["menu-link", "menu-link", "menu-link"],
  },
  {
    type: "slideshow",
    label: "Apresentação de slides",
    description: "Imagens grandes com texto e botão, que passam sozinhas.",
    icon: "gallery",
    allowedIn: ["template"],
    fields: [
      select("height", "Altura", opt(["small", "Pequena"], ["medium", "Média"], ["large", "Grande"]), "medium"),
      checkbox("autoplay", "Passar slides sozinho", true),
      { ...slider("interval", "Tempo entre slides", 3, 12, "s", 6), visibleWhen: { field: "autoplay", equals: true } },
      ...appearance(),
    ],
    blocks: { types: ["slide"], max: 5 },
    defaultBlocks: ["slide"],
  },
  {
    type: "hero",
    label: "Destaque de abertura",
    description: "Chamada principal da página inicial, com até dois botões.",
    icon: "layout",
    allowedIn: ["template"],
    fields: [
      text("eyebrow", "Texto acima do título", "Nova coleção", 40),
      text("heading", "Título", "Essenciais do dia a dia, feitos para durar", 80),
      textarea("body", "Texto", "Peças atemporais em tecidos de qualidade, com frete grátis e troca fácil.", 300),
      text("primaryLabel", "Botão principal", "Comprar agora", 40),
      link("primaryLink", "Link do botão principal", "/store"),
      text("secondaryLabel", "Botão secundário", "Ver categorias", 40),
      link("secondaryLink", "Link do botão secundário", "#categories"),
      segmented("align", "Alinhamento", opt(["left", "Esquerda"], ["center", "Centro"]), "center"),
      select("height", "Altura", opt(["small", "Pequena"], ["medium", "Média"], ["large", "Grande"]), "medium"),
      checkbox("useImage", "Usar imagem de fundo", false),
      { ...image("image", "Imagem de fundo"), visibleWhen: { field: "useImage", equals: true } },
      slider("interval", "Tempo entre imagens do fundo", 3, 12, "s", 6),
      ...appearance(),
    ],
    blocks: { types: ["bg-slide"], max: 5 },
    defaultBlocks: [],
  },
  {
    type: "category-list",
    label: "Lista de categorias",
    description: "Categorias da loja com a foto de um produto de cada uma.",
    icon: "grid",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Compre por categoria"),
      slider("count", "Categorias a mostrar", 2, 8, "", 4),
      checkbox("showAll", "Mostrar link “Ver tudo”", true),
      ...appearance(),
    ],
  },
  {
    type: "product-grid",
    label: "Grade de produtos",
    description: "Produtos da loja: os mais recentes ou em ordem alfabética.",
    icon: "bag",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Novidades"),
      text("subheading", "Subtítulo", "", 120),
      segmented("source", "Quais produtos", opt(["latest", "Mais recentes"], ["title", "Ordem alfabética"]), "latest"),
      slider("count", "Produtos a mostrar", 2, 12, "", 8),
      checkbox("price", "Mostrar preço", true),
      ...appearance(),
    ],
  },
  {
    type: "banner-pair",
    label: "Banners lado a lado",
    description: "Até dois banners com imagem, texto e link.",
    icon: "image",
    allowedIn: ["template"],
    fields: appearance(),
    blocks: { types: ["banner"], max: 2 },
    defaultBlocks: ["banner", "banner"],
  },
  {
    type: "testimonials",
    label: "Avaliações de clientes",
    description: "Depoimentos com estrelas.",
    icon: "star",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "O que dizem os clientes"),
      text("subheading", "Subtítulo", "Nota 4,9 de 5 em pedidos verificados.", 120),
      ...appearance(),
    ],
    blocks: { types: ["review"], max: 6 },
    defaultBlocks: ["review", "review", "review"],
  },
  {
    type: "faq",
    label: "Perguntas frequentes",
    description: "Perguntas e respostas que abrem ao clicar.",
    icon: "question",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Perguntas frequentes"),
      text("subheading", "Texto de apoio", "Ainda tem dúvidas?", 120),
      text("contactLabel", "Texto do link de contato", "Fale conosco", 40),
      link("contactLink", "Link de contato", "/contact"),
      ...appearance(),
    ],
    blocks: { types: ["faq-item"], max: 10 },
    defaultBlocks: ["faq-item", "faq-item", "faq-item"],
  },
  {
    type: "custom-html",
    label: "HTML personalizado",
    description: "Um trecho de HTML seu. Scripts e eventos são removidos por segurança.",
    icon: "code",
    allowedIn: ["template"],
    fields: [
      { kind: "textarea", id: "html", label: "HTML", default: "<p>Escreva seu HTML aqui.</p>", max: 5000 },
      ...appearance(),
    ],
  },
  {
    type: "collection-list",
    label: "Lista de coleções",
    description: "Atalhos para as coleções da loja.",
    icon: "grid",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Compre por coleção"),
      segmented("columns", "Colunas", opt(["3", "3"], ["4", "4"]), "3"),
      ...appearance(),
    ],
  },
  {
    type: "featured-collection",
    label: "Coleção em destaque",
    description: "Vitrine de produtos de uma coleção.",
    icon: "bag",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Mais vendidos"),
      { kind: "select", id: "collection", label: "Coleção", options: COLLECTION_FIXED_OPTIONS, default: "all", dynamic: "collections" },
      slider("count", "Produtos a mostrar", 2, 8, "", 4),
      checkbox("price", "Mostrar preço", true),
      ...appearance(),
    ],
  },
  {
    type: "rich-text",
    label: "Texto rico",
    description: "Título, texto e botão opcional.",
    icon: "type",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Fale sobre a sua marca"),
      richtext("body", "Texto", "Conte em poucas linhas o que torna a loja especial."),
      segmented("align", "Alinhamento", opt(["left", "Esquerda"], ["center", "Centro"]), "center"),
      text("buttonLabel", "Texto do botão", ""),
      link("buttonLink", "Link do botão"),
      ...appearance(),
    ],
  },
  {
    type: "image-with-text",
    label: "Mídia com texto",
    description: "Imagem de um lado e texto do outro.",
    icon: "image",
    allowedIn: ["template"],
    fields: [
      image("image", "Imagem"),
      segmented("side", "Lado da imagem", opt(["left", "Esquerda"], ["right", "Direita"]), "left"),
      text("eyebrow", "Texto acima do título", "", 40),
      text("heading", "Título", "Feito com cuidado"),
      richtext("body", "Texto", "Use este espaço para contar uma história ou destacar um produto."),
      text("buttonLabel", "Texto do botão", "Saiba mais"),
      link("buttonLink", "Link do botão"),
      ...appearance(),
    ],
  },
  {
    type: "icons-with-text",
    label: "Texto com ícones",
    description: "Pequenos destaques com ícone, como entrega e atendimento.",
    icon: "sparkles",
    allowedIn: ["template"],
    fields: [text("heading", "Título", ""), ...appearance()],
    blocks: { types: ["icon-item"], max: 6 },
    defaultBlocks: ["icon-item", "icon-item", "icon-item"],
  },
  {
    type: "benefit-strip",
    label: "Faixa de benefícios",
    description: "Até seis destaques lado a lado, com ícone, título e texto, separados por linhas.",
    icon: "sparkles",
    allowedIn: ["template"],
    fields: [...appearance()],
    blocks: { types: ["benefit-item"], max: 6 },
    defaultBlocks: ["benefit-item", "benefit-item", "benefit-item", "benefit-item"],
  },
  {
    type: "category-carousel",
    label: "Categorias em círculos",
    description: "Categorias com foto redonda, em uma linha que rola na horizontal, com link para ver todas.",
    icon: "grid",
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Compre por categoria", 60),
      text("linkLabel", "Texto do link", "Ver todas as categorias", 40),
      link("linkLink", "Link do texto", "/categories"),
      ...appearance(),
    ],
    blocks: { types: ["category-circle"], max: 12 },
    defaultBlocks: ["category-circle", "category-circle", "category-circle", "category-circle"],
  },
  {
    type: "multicolumn",
    label: "Múltiplas colunas",
    description: "Colunas lado a lado com título e texto.",
    icon: "columns",
    allowedIn: ["template"],
    fields: [text("heading", "Título", ""), ...appearance()],
    blocks: { types: ["column"], max: 4 },
    defaultBlocks: ["column", "column"],
  },
  {
    type: "newsletter",
    label: "Newsletter",
    description: "Campo para o visitante deixar o e-mail.",
    icon: "mail",
    // A vitrine desenha o formulário; sem cadastro de e-mail no backend, o envio só confirma na tela.
    allowedIn: ["template"],
    fields: [
      text("heading", "Título", "Receba as novidades"),
      textarea("subheading", "Subtítulo", "Cadastre seu e-mail para saber dos lançamentos.", 200),
      text("placeholder", "Texto do campo", "Seu e-mail", 60),
      text("buttonLabel", "Texto do botão", "Quero receber", 40),
      text("note", "Texto pequeno abaixo", "Sem spam. Cancele quando quiser.", 80),
      text("thanks", "Mensagem após enviar", "Obrigado! Em breve você recebe nossas novidades.", 120),
      ...appearance(),
    ],
  },
  {
    type: "login-intro",
    label: "Topo do login",
    description: "Logo, título e texto da tela de entrada da conta.",
    icon: "file",
    allowedIn: ["template"],
    fields: [
      logo("logoImage", "Logo da loja"),
      text("heading", "Título", "Bem-vindo de volta"),
      text("subheading", "Nome da loja", "Avallio Shop", 60),
      textarea("body", "Texto", "Entre para ter uma experiência de compra melhor.", 300),
      segmented("align", "Alinhamento", opt(["left", "Esquerda"], ["center", "Centro"]), "center"),
      ...appearance(),
    ],
  },
  {
    type: "main-content",
    label: "Conteúdo principal",
    description: "O conteúdo próprio desta página. Não pode ser removido.",
    icon: "file",
    allowedIn: ["template"],
    fixed: true,
    fields: [text("heading", "Título", "", 80), segmented("contentWidth", "Largura do conteúdo", opt(["narrow", "Estreita"], ["wide", "Larga"]), "narrow"), ...appearance()],
  },
  {
    type: "footer",
    label: "Rodapé",
    description: "Links, contato e direitos.",
    icon: "panel-bottom",
    allowedIn: ["footer"],
    fixed: true,
    fields: [text("copyright", "Texto de direitos", "© Minha loja. Todos os direitos reservados.", 120), ...appearance()],
    blocks: { types: ["footer-menu", "footer-link"], max: 8 },
    defaultBlocks: ["footer-menu", "footer-menu"],
  },
];

export const BLOCK_DEFS: BlockDef[] = [
  { type: "announcement", label: "Aviso", icon: "megaphone", titleField: "text", fields: [text("text", "Texto", "Frete grátis acima de R$ 199", 100), link("link", "Link")] },
  { type: "menu-link", label: "Link do menu", icon: "link", titleField: "label", fields: [text("label", "Texto", "Início", 30), link("link", "Link", "/")] },
  {
    type: "footer-menu",
    label: "Menu",
    icon: "list",
    titleField: "menu",
    fields: [{ kind: "select", id: "menu", label: "Menu do tema", options: [], default: "", dynamic: "menus" }],
  },
  { type: "bg-slide", label: "Imagem do fundo", icon: "image", titleField: "image", fields: [logo("image", "Imagem", 1600), logo("imageMobile", "Imagem no celular (opcional)", 1200)] },
  {
    type: "benefit-item",
    label: "Benefício",
    icon: "sparkles",
    titleField: "title",
    fields: [select("icon", "Ícone", ICONS, "tag"), text("title", "Título", "5% de desconto", 60), text("text", "Texto", "no pagamento via PIX", 80)],
  },
  {
    type: "category-circle",
    label: "Categoria",
    icon: "grid",
    titleField: "label",
    fields: [text("label", "Nome", "Categoria", 40), logo("image", "Foto (círculo)", 400), link("link", "Link", "/store")],
  },
  {
    type: "slide",
    label: "Slide",
    icon: "image",
    titleField: "heading",
    fields: [
      segmented("mediaType", "Fundo", opt(["image", "Imagem"], ["color", "Cor"]), "image"),
      { ...logo("image", "Imagem", 1600), visibleWhen: { field: "mediaType", equals: "image" } },
      { ...logo("imageMobile", "Imagem no celular (opcional)", 1200), visibleWhen: { field: "mediaType", equals: "image" } },
      { ...colorScheme("scheme", "Esquema de cores", "escuro"), visibleWhen: { field: "mediaType", equals: "color" } },
      text("eyebrow", "Texto acima do título", "", 40),
      text("heading", "Título", "Novidades da temporada", 80),
      segmented("headingSize", "Tamanho do título", opt(["large", "Grande"], ["small", "Pequeno"]), "large"),
      richtext("body", "Texto", "Ofertas por tempo limitado.", 300),
      text("buttonLabel", "Texto do botão", "Ver ofertas", 40),
      link("buttonLink", "Link do botão"),
      segmented("align", "Alinhamento do texto", opt(["left", "Esquerda"], ["center", "Centro"]), "left"),
    ],
  },
  {
    type: "icon-item",
    label: "Destaque",
    icon: "sparkles",
    titleField: "title",
    fields: [select("icon", "Ícone", ICONS, "truck"), text("title", "Título", "Entrega para todo o país", 60), textarea("text", "Texto", "Acompanhe cada etapa do pedido.", 160)],
  },
  {
    type: "column",
    label: "Coluna",
    icon: "columns",
    titleField: "title",
    fields: [text("title", "Título", "Título da coluna", 60), richtext("text", "Texto", "Descreva esta coluna.", 300), link("link", "Link")],
  },
  {
    type: "banner",
    label: "Banner",
    icon: "image",
    titleField: "heading",
    fields: [
      image("image", "Imagem", "product:1"),
      text("eyebrow", "Texto acima do título", "Por tempo limitado", 40),
      text("heading", "Título", "Coleção de inverno", 60),
      text("text", "Texto", "Camadas quentes para os dias frios que vêm aí.", 120),
      text("buttonLabel", "Texto do link", "Ver a coleção", 40),
      link("link", "Link", "/store"),
    ],
  },
  {
    type: "review",
    label: "Avaliação",
    icon: "star",
    titleField: "name",
    fields: [
      text("name", "Nome", "Mariana S.", 40),
      text("city", "Cidade", "São Paulo, SP", 40),
      textarea("text", "Depoimento", "O moletom é incrivelmente macio e o caimento é perfeito.", 300),
      slider("stars", "Estrelas", 1, 5, "", 5),
    ],
  },
  {
    type: "faq-item",
    label: "Pergunta",
    icon: "question",
    titleField: "question",
    fields: [
      text("question", "Pergunta", "Quanto tempo leva a entrega?", 120),
      textarea("answer", "Resposta", "Os pedidos são despachados em até 1 dia útil.", 500),
    ],
  },
  {
    type: "footer-link",
    label: "Link do rodapé",
    icon: "link",
    titleField: "label",
    // Links com o mesmo título de coluna ficam juntos. Vazio = uma coluna só, sem título.
    fields: [text("label", "Texto", "Contato", 30), link("link", "Link", "/"), text("column", "Título da coluna", "", 30)],
  },
];

const CORE_SETTINGS_GROUPS: SettingsGroupDef[] = [
  {
    id: "logo",
    label: "Logo e nome",
    fields: [logo("favicon", "Favicon (ícone da aba)", 64)],
  },
  { id: "colors", label: "Cores", fields: [colorScheme("defaultScheme", "Esquema de cores padrão", "claro")] },
  {
    id: "typography",
    label: "Tipografia",
    fields: [
      select("headingFont", "Fonte dos títulos", opt(["sans", "Sem serifa"], ["serif", "Com serifa"], ["mono", "Monoespaçada"]), "sans"),
      select("bodyFont", "Fonte do texto", opt(["sans", "Sem serifa"], ["serif", "Com serifa"], ["mono", "Monoespaçada"]), "sans"),
      slider("baseSize", "Tamanho base do texto", 14, 20, "px", 16),
      segmented("headingWeight", "Peso dos títulos", opt(["normal", "Normal"], ["bold", "Negrito"]), "bold"),
    ],
  },
  {
    id: "layout",
    label: "Layout de página",
    fields: [
      select("pageLayout", "Modelo visual", opt(["padrao", "Padrão da loja"], ["vitrine", "Vitrine"]), "padrao"),
      slider("pageWidth", "Largura máxima da página", 960, 1600, "px", 1200, 20),
      slider("sectionGap", "Espaço entre seções", 0, 80, "px", 0),
      slider("cornerRadius", "Cantos arredondados", 0, 24, "px", 8),
    ],
  },
  {
    id: "buttons",
    label: "Botões",
    fields: [
      segmented("buttonStyle", "Estilo", opt(["solid", "Cheio"], ["outline", "Contorno"]), "solid"),
      slider("buttonRadius", "Arredondamento", 0, 40, "px", 8),
      checkbox("buttonUppercase", "Texto em maiúsculas", false),
    ],
  },
  {
    id: "products",
    label: "Cartões de produto",
    fields: [
      checkbox("discountBadge", "Mostrar selo de desconto (% OFF)", false),
      // 0 desliga. Só ligue com o mesmo número de parcelas sem juros que o pagamento oferece.
      slider("installments", "Parcelas sem juros mostradas", 0, 12, "x", 0),
      checkbox("pixPrice", "Mostrar preço no Pix", false),
      slider("pixDiscount", "Desconto no Pix", 1, 30, "%", 5),
      // Frete grátis aparece só nos produtos com o metadado free_shipping = true.
      checkbox("freeShipping", "Mostrar frete grátis nos produtos marcados", false),
      // Fotos de produto são sempre quadradas. Foto fora da proporção é encaixada no quadro, sem cortar.
    ],
  },
  {
    id: "code",
    label: "Código",
    // CSS aplicado à loja inteira. Também dá para editar na tela Código, com mais espaço.
    fields: [{ kind: "css", id: "customCss", label: "CSS", default: "", max: 5000 }],
  },
];

/** Campos que saíram do editor porque a loja não os desenha. Temas gravados antes ainda podem tê-los: eles são ignorados. */
export const SETTINGS_GROUPS: SettingsGroupDef[] = CORE_SETTINGS_GROUPS;

export const RETIRED_SETTINGS = [
  "storeName",
  "logoText",
  "logoWidth",
  "animations",
  "animationSpeed",
  "cartType",
  "cartNote",
];
/** Campos do modelo Mova, que saiu do editor. Temas gravados antes ainda podem tê-los: os valores são ignorados. */
export const RETIRED_SETTING_PREFIXES = ["mv"];

export const DEFAULT_COPY: Record<string, string> = {
  addToCart: "Adicionar ao carrinho",
  viewAll: "Ver tudo",
  subscribe: "Inscrever-se",
  searchPlaceholder: "Buscar na loja",
  cartLabel: "Carrinho",
};

export const COPY_LABELS: Record<string, string> = {
  addToCart: "Botão de comprar",
  viewAll: "Link para ver tudo",
  subscribe: "Botão de inscrição",
  searchPlaceholder: "Texto do campo de busca",
  cartLabel: "Rótulo do carrinho",
};

const sectionMap = new Map(SECTION_DEFS.map((d) => [d.type, d]));
const blockMap = new Map(BLOCK_DEFS.map((d) => [d.type, d]));

export const sectionDef = (type: string): SectionDef | undefined => sectionMap.get(type);
export const blockDef = (type: string): BlockDef | undefined => blockMap.get(type);

export function sectionsAllowedIn(group: Group): SectionDef[] {
  return SECTION_DEFS.filter((d) => d.allowedIn.includes(group) && !d.fixed);
}

export function isValueField(f: Field): f is Exclude<Field, { kind: "heading" }> {
  return f.kind !== "heading";
}

/** Valores padrão de uma lista de campos. */
export function defaultsFor(fields: Field[]): Values {
  const out: Values = {};
  for (const f of fields) if (isValueField(f)) out[f.id] = f.default as Value;
  return out;
}

export const SECTION_COMMON_FIELDS = appearance();
