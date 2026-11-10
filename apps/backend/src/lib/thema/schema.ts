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
const heading = (id: string, label: string): Field => ({ kind: "heading", id, label });
const css = (): Field => ({ kind: "css", id: "css", label: "CSS personalizado", default: "", max: 2000 });

export const IMAGE_PLACEHOLDERS: Option[] = opt(
  ["ph:blue", "Degradê azul"],
  ["ph:green", "Degradê verde"],
  ["ph:sand", "Degradê areia"],
  ["ph:dark", "Degradê escuro"],
);

export const COLLECTIONS: Option[] = opt(
  ["tecnologia", "Tecnologia"],
  ["casa", "Casa e cozinha"],
  ["papelaria", "Papelaria"],
  ["pets", "Pets"],
  ["bolsas", "Bolsas e mochilas"],
);

const ICONS: Option[] = opt(["truck", "Entrega"], ["shield", "Segurança"], ["headset", "Atendimento"], ["return", "Devolução"], ["star", "Destaque"]);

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
      select("collection", "Coleção", [{ value: "latest", label: "Mais recentes da loja" }, ...COLLECTIONS], "tecnologia"),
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
    // A loja ainda não desenha a newsletter (não há cadastro de e-mail), então o editor não a oferece.
    allowedIn: [],
    fields: [
      text("heading", "Título", "Receba as novidades"),
      textarea("subheading", "Subtítulo", "Cadastre seu e-mail para saber dos lançamentos.", 200),
      text("placeholder", "Texto do campo", "Seu e-mail", 60),
      text("buttonLabel", "Texto do botão", "Quero receber", 40),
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
    blocks: { types: ["footer-link"], max: 8 },
    defaultBlocks: ["footer-link", "footer-link"],
  },
];

export const BLOCK_DEFS: BlockDef[] = [
  { type: "announcement", label: "Aviso", icon: "megaphone", titleField: "text", fields: [text("text", "Texto", "Frete grátis acima de R$ 199", 100), link("link", "Link")] },
  { type: "menu-link", label: "Link do menu", icon: "link", titleField: "label", fields: [text("label", "Texto", "Início", 30), link("link", "Link", "/")] },
  {
    type: "slide",
    label: "Slide",
    icon: "image",
    titleField: "heading",
    fields: [
      segmented("mediaType", "Fundo", opt(["image", "Imagem"], ["color", "Cor"]), "image"),
      { ...image("image", "Imagem"), visibleWhen: { field: "mediaType", equals: "image" } },
      { ...colorScheme("scheme", "Esquema de cores", "escuro"), visibleWhen: { field: "mediaType", equals: "color" } },
      text("eyebrow", "Texto acima do título", "", 40),
      text("heading", "Título", "Novidades da temporada", 80),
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
    type: "footer-link",
    label: "Link do rodapé",
    icon: "link",
    titleField: "label",
    // Links com o mesmo título de coluna ficam juntos. Vazio = uma coluna só, sem título.
    fields: [text("label", "Texto", "Contato", 30), link("link", "Link", "/"), text("column", "Título da coluna", "", 30)],
  },
];

export const SETTINGS_GROUPS: SettingsGroupDef[] = [
  {
    id: "logo",
    label: "Logo e nome",
    fields: [text("storeName", "Nome da loja", "Minha loja", 40), slider("logoWidth", "Largura máxima do logo", 60, 320, "px", 180, 2)],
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
    id: "animations",
    label: "Animações",
    fields: [checkbox("animations", "Ativar animações", true), select("animationSpeed", "Velocidade", opt(["slow", "Lenta"], ["normal", "Normal"], ["fast", "Rápida"]), "normal")],
  },
  {
    id: "products",
    label: "Cartões de produto",
    fields: [
      checkbox("discountBadge", "Mostrar selo de desconto (% OFF)", false),
      // 0 desliga. Só ligue com o mesmo número de parcelas sem juros que o pagamento oferece.
      slider("installments", "Parcelas sem juros mostradas", 0, 12, "x", 0),
    ],
  },
  {
    id: "cart",
    label: "Carrinho",
    fields: [segmented("cartType", "Tipo", opt(["drawer", "Gaveta lateral"], ["page", "Página"]), "drawer"), checkbox("cartNote", "Pedir observação do pedido", false)],
  },
];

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
