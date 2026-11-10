// Conteúdo inicial do tema "Medusa": a vitrine original da loja, com as mesmas seções editáveis. Os valores de cor aqui são dados do tema, não da interface.
import { TEMPLATES } from "./templates";
import { DEFAULT_COPY, SETTINGS_GROUPS, defaultsFor } from "./schema";
import { createBlock, createSection } from "./ops";
import type { Block, ColorScheme, Section, ThemeContent, Values } from "./types";

const SCHEMES: ColorScheme[] = [
  { id: "claro", name: "Claro", bg: "#ffffff", text: "#111111", accent: "#2f5bea", buttonBg: "#111111", buttonText: "#ffffff" },
  { id: "escuro", name: "Escuro", bg: "#101114", text: "#f4f4f4", accent: "#aef380", buttonBg: "#f4f4f4", buttonText: "#101114" },
  { id: "suave", name: "Suave", bg: "#f3f1ec", text: "#2b2b2b", accent: "#8a5a2b", buttonBg: "#2b2b2b", buttonText: "#f3f1ec" },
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
  header.settings = { ...header.settings, logoPosition: "left" };

  // Início da loja original: título, frase de boas-vindas e, em seguida, uma faixa por coleção.
  const hero = createSection("slideshow", id(), id);
  hero.blocks = [
    withSettings(createBlock("slide", id()), {
      mediaType: "color",
      scheme: "suave",
      heading: "Avallio Shop",
      body: "Welcome to our store",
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

export function cloneContent(c: ThemeContent): ThemeContent {
  return structuredClone(c);
}
