// Formato de tema próprio e simples. O editor é genérico: ele só lê o esquema (schema.ts) e edita este conteúdo.

export type Group = "header" | "template" | "footer";
export type Value = string | number | boolean;
export type Values = Record<string, Value>;

export interface Option {
  value: string;
  label: string;
}

interface FieldBase {
  id: string;
  label: string;
  /** Campo condicional: só aparece quando outro campo tem este valor. */
  visibleWhen?: { field: string; equals: Value };
}

export type Field =
  | (FieldBase & { kind: "text"; default: string; max: number })
  | (FieldBase & { kind: "textarea"; default: string; max: number })
  | (FieldBase & { kind: "richtext"; default: string; max: number })
  | (FieldBase & { kind: "link"; default: string })
  | (FieldBase & { kind: "select"; options: Option[]; default: string; dynamic?: "collections" | "menus" })
  | (FieldBase & { kind: "segmented"; options: Option[]; default: string })
  | (FieldBase & { kind: "slider"; min: number; max: number; step: number; unit: string; default: number })
  | (FieldBase & { kind: "checkbox"; default: boolean })
  | (FieldBase & { kind: "color"; default: string })
  | (FieldBase & { kind: "colorScheme"; default: string })
  | (FieldBase & { kind: "image"; default: string })
  | (FieldBase & { kind: "logo"; default: string; maxSide: number })
  | (FieldBase & { kind: "css"; default: string; max: number })
  | (FieldBase & { kind: "heading" });

export type ValueField = Exclude<Field, { kind: "heading" }>;

export interface Block {
  id: string;
  type: string;
  hidden: boolean;
  settings: Values;
}

export interface Section {
  id: string;
  type: string;
  hidden: boolean;
  settings: Values;
  blocks: Block[];
}

export interface ColorScheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  accent: string;
  buttonBg: string;
  buttonText: string;
}

/** Página dentro de um menu: rótulo e link. */
export interface MenuItem {
  id: string;
  label: string;
  link: string;
}

/** Menu do tema (ex.: "Institucional"). Os rodapés escolhem quais menus mostrar. */
export interface Menu {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface ThemeContent {
  /** Sobe a cada gravação. Serve para detectar edição em outra janela. */
  version: number;
  /** Menus criados no tema, com as páginas de cada um */
  menus: Menu[];
  /** Compartilhados por todas as páginas */
  header: Section[];
  footer: Section[];
  /** Corpo de cada modelo de página */
  templates: Record<string, Section[]>;
  /** Configurações globais do tema */
  settings: Values;
  colorSchemes: ColorScheme[];
  /** Textos padrão do tema (rótulos de botões etc.) */
  copy: Record<string, string>;
}

export interface SectionDef {
  type: string;
  label: string;
  description: string;
  icon: string;
  allowedIn: Group[];
  /** Fixa: não pode ser removida, ocultada, duplicada nem movida */
  fixed?: boolean;
  fields: Field[];
  blocks?: { types: string[]; max: number };
  defaultBlocks?: string[];
}

export interface BlockDef {
  type: string;
  label: string;
  icon: string;
  fields: Field[];
  /** Campo cujo valor serve de título na árvore */
  titleField?: string;
}

export interface SettingsGroupDef {
  id: string;
  label: string;
  fields: Field[];
  /** Grupo que só aparece no editor quando outro campo do tema tem este valor. */
  visibleWhen?: { field: string; equals: Value };
}

export interface Ref {
  sectionId: string;
  blockId?: string;
}

export interface Selection {
  sectionId: string;
  blockId?: string;
}
