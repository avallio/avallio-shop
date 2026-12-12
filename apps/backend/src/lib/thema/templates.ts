export interface TemplateDef {
  key: string;
  label: string;
  /** Itens de exemplo para escolher o que a pré-visualização mostra. Só mudam o contexto, não o conteúdo editado. */
  children?: { id: string; label: string }[];
}

export const TEMPLATES: TemplateDef[] = [
  { key: "index", label: "Página inicial" },
  {
    key: "product",
    label: "Produtos",
    children: [
      { id: "camiseta-basica", label: "Camiseta básica" },
      { id: "caneca-termica", label: "Caneca térmica" },
      { id: "fone-sem-fio", label: "Fone sem fio" },
    ],
  },
  {
    key: "collection",
    label: "Coleções",
    children: [
      { id: "tecnologia", label: "Tecnologia" },
      { id: "casa", label: "Casa e cozinha" },
      { id: "papelaria", label: "Papelaria" },
    ],
  },
  { key: "collections-list", label: "Lista de coleções" },
  { key: "gift-card", label: "Cartão-presente" },
  { key: "cart", label: "Carrinho" },
  { key: "checkout", label: "Checkout e contas de cliente" },
  { key: "login", label: "Entrar na conta" },
  {
    key: "page",
    label: "Páginas",
    children: [
      { id: "sobre-nos", label: "Sobre nós" },
      { id: "contato", label: "Contato" },
      { id: "trocas", label: "Trocas e devoluções" },
    ],
  },
  {
    key: "blog",
    label: "Blogs",
    children: [
      { id: "novidades", label: "Novidades" },
      { id: "dicas", label: "Dicas" },
    ],
  },
  {
    key: "article",
    label: "Posts do blog",
    children: [
      { id: "como-escolher", label: "Como escolher o produto certo" },
      { id: "cuidados", label: "Cuidados no dia a dia" },
    ],
  },
  { key: "search", label: "Pesquisa" },
  { key: "password", label: "Senha" },
];

export const TEMPLATE_KEYS: string[] = TEMPLATES.map((t) => t.key);

export function templateDef(key: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.key === key);
}

export function templateLabel(key: string, resource?: string): string {
  const def = templateDef(key);
  if (!def) return key;
  const child = resource ? def.children?.find((c) => c.id === resource) : undefined;
  return child ? `${def.label} › ${child.label}` : def.label;
}

export function isTemplateKey(key: string): boolean {
  return TEMPLATE_KEYS.includes(key);
}

export function isResource(key: string, resource: string): boolean {
  return Boolean(templateDef(key)?.children?.some((c) => c.id === resource));
}

/** Destinos internos que o campo de link sugere. */
export const LINK_SUGGESTIONS: { value: string; label: string }[] = [
  { value: "/", label: "Página inicial" },
  { value: "/cart", label: "Carrinho" },
  { value: "/search", label: "Pesquisa" },
  ...TEMPLATES.filter((t) => t.children && t.key !== "article").flatMap((t) =>
    (t.children ?? []).map((c) => ({
      value: `/${t.key === "product" ? "products" : t.key === "collection" ? "collections" : t.key === "page" ? "pages" : "blogs"}/${c.id}`,
      label: `${t.label}: ${c.label}`,
    })),
  ),
];
