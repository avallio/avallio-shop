// Conteúdo inicial do tema de exemplo. Os valores de cor aqui são dados do tema, não da interface.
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

  const announcement = createSection("announcement-bar", id(), id);
  announcement.blocks = [
    withSettings(createBlock("announcement", id()), { text: "Ofertas da temporada com até 25% de desconto" }),
    withSettings(createBlock("announcement", id()), { text: "Frete grátis para compras acima de R$ 199" }),
  ];
  announcement.settings = { ...announcement.settings, scheme: "escuro", paddingTop: 10, paddingBottom: 10 };

  const header = createSection("header", id(), id);
  const labels = [
    ["Início", "/"],
    ["Mais vendidos", "/collections/tecnologia"],
    ["Coleções", "/collections-list"],
    ["Contato", "/pages/contato"],
  ];
  header.blocks = labels.map(([label, link]) => withSettings(createBlock("menu-link", id()), { label, link }));

  const slideshow = createSection("slideshow", id(), id);
  slideshow.blocks = [
    withSettings(createBlock("slide", id()), {
      heading: "Seleção da temporada",
      body: "Produtos escolhidos para a casa, o trabalho e o dia a dia.",
      buttonLabel: "Ver ofertas",
      buttonLink: "/collections/tecnologia",
    }),
  ];
  slideshow.settings = { ...slideshow.settings, paddingTop: 0, paddingBottom: 0, width: "full" };

  const collections = withSettings(createSection("collection-list", id(), id), { heading: "Compre por coleção" });
  const featured = withSettings(createSection("featured-collection", id(), id), { heading: "Mais vendidos" });

  const richText = { ...createSection("rich-text", id(), id), hidden: true };
  const imageText = { ...createSection("image-with-text", id(), id), hidden: true };

  const icons = createSection("icons-with-text", id(), id);
  icons.blocks = [
    withSettings(createBlock("icon-item", id()), { icon: "truck", title: "Entrega para todo o país", text: "Acompanhe cada etapa do pedido." }),
    withSettings(createBlock("icon-item", id()), { icon: "shield", title: "Compra protegida", text: "Pagamento com criptografia." }),
    withSettings(createBlock("icon-item", id()), { icon: "return", title: "Troca em 7 dias", text: "Sem burocracia para devolver." }),
  ];
  icons.settings = { ...icons.settings, scheme: "suave" };

  const newsletter = createSection("newsletter", id(), id);

  const footer = createSection("footer", id(), id);
  footer.blocks = [
    withSettings(createBlock("footer-link", id()), { label: "Trocas e devoluções", link: "/pages/trocas" }),
    withSettings(createBlock("footer-link", id()), { label: "Sobre nós", link: "/pages/sobre-nos" }),
    withSettings(createBlock("footer-link", id()), { label: "Contato", link: "/pages/contato" }),
  ];
  footer.settings = { ...footer.settings, scheme: "escuro" };

  const templates: Record<string, Section[]> = {};
  for (const t of TEMPLATES) {
    if (t.key === "index") {
      templates.index = [slideshow, collections, featured, richText, imageText, icons, newsletter];
    } else {
      templates[t.key] = [withSettings(createSection("main-content", id(), id), { heading: t.label })];
    }
  }

  const settings: Values = {};
  for (const g of SETTINGS_GROUPS) Object.assign(settings, defaultsFor(g.fields));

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
