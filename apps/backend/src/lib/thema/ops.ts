// Operações puras sobre o conteúdo do tema. Nenhuma altera o objeto recebido: todas devolvem um novo conteúdo.
// Quando a operação não é permitida, lançam OpError (a interface evita chamar nesses casos, a regra fica aqui também).
import { blockDef, defaultsFor, sectionDef } from "./schema";
import { stripRich } from "./richtext";
import type { Block, ColorScheme, Group, Ref, Section, ThemeContent, Value } from "./types";

export class OpError extends Error {
  constructor(public code: "not_found" | "not_allowed" | "fixed" | "max_blocks" | "in_use" | "last_scheme") {
    super(code);
    this.name = "OpError";
  }
}

export type IdFn = () => string;
export const uid: IdFn = () => globalThis.crypto.randomUUID();

export function listOf(c: ThemeContent, tpl: string, group: Group): Section[] {
  if (group === "header") return c.header;
  if (group === "footer") return c.footer;
  return c.templates[tpl] ?? [];
}

function withList(c: ThemeContent, tpl: string, group: Group, list: Section[]): ThemeContent {
  if (group === "header") return { ...c, header: list };
  if (group === "footer") return { ...c, footer: list };
  return { ...c, templates: { ...c.templates, [tpl]: list } };
}

const GROUPS: Group[] = ["header", "template", "footer"];

export function locate(c: ThemeContent, tpl: string, sectionId: string): { group: Group; index: number; section: Section } | null {
  for (const group of GROUPS) {
    const list = listOf(c, tpl, group);
    const index = list.findIndex((s) => s.id === sectionId);
    if (index >= 0) return { group, index, section: list[index] };
  }
  return null;
}

export function locateBlock(c: ThemeContent, tpl: string, blockId: string): { section: Section; index: number; block: Block } | null {
  for (const group of GROUPS) {
    for (const section of listOf(c, tpl, group)) {
      const index = section.blocks.findIndex((b) => b.id === blockId);
      if (index >= 0) return { section, index, block: section.blocks[index] };
    }
  }
  return null;
}

function mustLocate(c: ThemeContent, tpl: string, id: string) {
  const loc = locate(c, tpl, id);
  if (!loc) throw new OpError("not_found");
  return loc;
}

export function createBlock(type: string, id: string): Block {
  const def = blockDef(type);
  if (!def) throw new OpError("not_found");
  return { id, type, hidden: false, settings: defaultsFor(def.fields) };
}

export function createSection(type: string, id: string, newId: IdFn = uid): Section {
  const def = sectionDef(type);
  if (!def) throw new OpError("not_found");
  return {
    id,
    type,
    hidden: false,
    settings: defaultsFor(def.fields),
    blocks: (def.defaultBlocks ?? []).map((bt) => createBlock(bt, newId())),
  };
}

function defaultIndex(list: Section[], group: Group, type: string): number {
  if (group === "header" && type === "announcement-bar") return 0;
  if (group === "footer") {
    const fixed = list.findIndex((s) => sectionDef(s.type)?.fixed);
    return fixed >= 0 ? fixed : list.length;
  }
  return list.length;
}

export function addSection(c: ThemeContent, tpl: string, group: Group, section: Section, index?: number): ThemeContent {
  const def = sectionDef(section.type);
  if (!def || def.fixed || !def.allowedIn.includes(group)) throw new OpError("not_allowed");
  const list = [...listOf(c, tpl, group)];
  const at = index === undefined ? defaultIndex(list, group, section.type) : Math.max(0, Math.min(index, list.length));
  list.splice(at, 0, section);
  return withList(c, tpl, group, list);
}

function mapSection(c: ThemeContent, tpl: string, sectionId: string, fn: (s: Section) => Section): ThemeContent {
  const loc = mustLocate(c, tpl, sectionId);
  const list = listOf(c, tpl, loc.group).map((s) => (s.id === sectionId ? fn(s) : s));
  return withList(c, tpl, loc.group, list);
}

export function addBlock(c: ThemeContent, tpl: string, sectionId: string, block: Block, index?: number): ThemeContent {
  return mapSection(c, tpl, sectionId, (s) => {
    const rule = sectionDef(s.type)?.blocks;
    if (!rule || !rule.types.includes(block.type)) throw new OpError("not_allowed");
    if (s.blocks.length >= rule.max) throw new OpError("max_blocks");
    const blocks = [...s.blocks];
    blocks.splice(index === undefined ? blocks.length : Math.max(0, Math.min(index, blocks.length)), 0, block);
    return { ...s, blocks };
  });
}

export function removeNode(c: ThemeContent, tpl: string, ref: Ref): ThemeContent {
  if (ref.blockId) {
    return mapSection(c, tpl, ref.sectionId, (s) => {
      if (!s.blocks.some((b) => b.id === ref.blockId)) throw new OpError("not_found");
      return { ...s, blocks: s.blocks.filter((b) => b.id !== ref.blockId) };
    });
  }
  const loc = mustLocate(c, tpl, ref.sectionId);
  if (sectionDef(loc.section.type)?.fixed) throw new OpError("fixed");
  return withList(c, tpl, loc.group, listOf(c, tpl, loc.group).filter((s) => s.id !== ref.sectionId));
}

function cloneSection(s: Section, newId: IdFn): Section {
  return { ...s, id: newId(), settings: { ...s.settings }, blocks: s.blocks.map((b) => ({ ...b, id: newId(), settings: { ...b.settings } })) };
}

export function duplicateNode(c: ThemeContent, tpl: string, ref: Ref, newId: IdFn = uid): ThemeContent {
  if (ref.blockId) {
    return mapSection(c, tpl, ref.sectionId, (s) => {
      const i = s.blocks.findIndex((b) => b.id === ref.blockId);
      if (i < 0) throw new OpError("not_found");
      const max = sectionDef(s.type)?.blocks?.max ?? 0;
      if (s.blocks.length >= max) throw new OpError("max_blocks");
      const blocks = [...s.blocks];
      blocks.splice(i + 1, 0, { ...s.blocks[i], id: newId(), settings: { ...s.blocks[i].settings } });
      return { ...s, blocks };
    });
  }
  const loc = mustLocate(c, tpl, ref.sectionId);
  if (sectionDef(loc.section.type)?.fixed) throw new OpError("fixed");
  const list = [...listOf(c, tpl, loc.group)];
  list.splice(loc.index + 1, 0, cloneSection(loc.section, newId));
  return withList(c, tpl, loc.group, list);
}

export function toggleHidden(c: ThemeContent, tpl: string, ref: Ref): ThemeContent {
  if (ref.blockId) {
    return mapSection(c, tpl, ref.sectionId, (s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === ref.blockId ? { ...b, hidden: !b.hidden } : b)),
    }));
  }
  return mapSection(c, tpl, ref.sectionId, (s) => {
    if (sectionDef(s.type)?.fixed) throw new OpError("fixed");
    return { ...s, hidden: !s.hidden };
  });
}

/** `toIndex` é a posição do espaço onde se solta, contada na lista de destino antes de tirar o item. */
export function moveSection(c: ThemeContent, tpl: string, sectionId: string, toGroup: Group, toIndex: number): ThemeContent {
  const loc = mustLocate(c, tpl, sectionId);
  const def = sectionDef(loc.section.type);
  if (!def || def.fixed || !def.allowedIn.includes(toGroup)) throw new OpError("not_allowed");

  const without = listOf(c, tpl, loc.group).filter((s) => s.id !== sectionId);
  const target = loc.group === toGroup ? without : [...listOf(c, tpl, toGroup)];
  let at = toIndex;
  if (loc.group === toGroup && loc.index < toIndex) at -= 1;
  at = Math.max(0, Math.min(at, target.length));
  const inserted = [...target];
  inserted.splice(at, 0, loc.section);

  let next = withList(c, tpl, loc.group, loc.group === toGroup ? inserted : without);
  if (loc.group !== toGroup) next = withList(next, tpl, toGroup, inserted);
  return next;
}

export function moveBlock(c: ThemeContent, tpl: string, blockId: string, toSectionId: string, toIndex: number): ThemeContent {
  const from = locateBlock(c, tpl, blockId);
  if (!from) throw new OpError("not_found");
  const target = mustLocate(c, tpl, toSectionId).section;
  const rule = sectionDef(target.type)?.blocks;
  if (!rule || !rule.types.includes(from.block.type)) throw new OpError("not_allowed");
  const same = from.section.id === target.id;
  if (!same && target.blocks.length >= rule.max) throw new OpError("max_blocks");

  let at = toIndex;
  if (same && from.index < toIndex) at -= 1;
  let next = mapSection(c, tpl, from.section.id, (s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== blockId) }));
  next = mapSection(next, tpl, toSectionId, (s) => {
    const blocks = [...s.blocks];
    blocks.splice(Math.max(0, Math.min(at, blocks.length)), 0, from.block);
    return { ...s, blocks };
  });
  return next;
}

/** Move um item uma posição para cima (-1) ou para baixo (+1) dentro da lista em que está. */
export function nudge(c: ThemeContent, tpl: string, ref: Ref, dir: -1 | 1): ThemeContent {
  if (ref.blockId) {
    const found = locateBlock(c, tpl, ref.blockId);
    if (!found) throw new OpError("not_found");
    const target = found.index + dir;
    if (target < 0 || target >= found.section.blocks.length) return c;
    return moveBlock(c, tpl, ref.blockId, found.section.id, dir === 1 ? target + 1 : target);
  }
  const loc = mustLocate(c, tpl, ref.sectionId);
  const list = listOf(c, tpl, loc.group);
  const target = loc.index + dir;
  if (target < 0 || target >= list.length) return c;
  return moveSection(c, tpl, ref.sectionId, loc.group, dir === 1 ? target + 1 : target);
}

export function setSetting(c: ThemeContent, tpl: string, ref: Ref, key: string, value: Value): ThemeContent {
  return mapSection(c, tpl, ref.sectionId, (s) => {
    if (!ref.blockId) return { ...s, settings: { ...s.settings, [key]: value } };
    if (!s.blocks.some((b) => b.id === ref.blockId)) throw new OpError("not_found");
    return { ...s, blocks: s.blocks.map((b) => (b.id === ref.blockId ? { ...b, settings: { ...b.settings, [key]: value } } : b)) };
  });
}

export function setThemeSetting(c: ThemeContent, key: string, value: Value): ThemeContent {
  return { ...c, settings: { ...c.settings, [key]: value } };
}

export function setCopy(c: ThemeContent, key: string, value: string): ThemeContent {
  return { ...c, copy: { ...c.copy, [key]: value } };
}

function allSections(c: ThemeContent): Section[] {
  return [...c.header, ...c.footer, ...Object.values(c.templates).flat()];
}

export function schemeInUse(c: ThemeContent, schemeId: string): boolean {
  if (c.settings.defaultScheme === schemeId) return true;
  return allSections(c).some(
    (s) => s.settings.scheme === schemeId || s.blocks.some((b) => b.settings.scheme === schemeId),
  );
}

export function upsertScheme(c: ThemeContent, scheme: ColorScheme): ThemeContent {
  const exists = c.colorSchemes.some((s) => s.id === scheme.id);
  if (!exists && c.colorSchemes.length >= 8) throw new OpError("not_allowed");
  return {
    ...c,
    colorSchemes: exists ? c.colorSchemes.map((s) => (s.id === scheme.id ? scheme : s)) : [...c.colorSchemes, scheme],
  };
}

export function removeScheme(c: ThemeContent, schemeId: string): ThemeContent {
  if (c.colorSchemes.length <= 1) throw new OpError("last_scheme");
  if (schemeInUse(c, schemeId)) throw new OpError("in_use");
  return { ...c, colorSchemes: c.colorSchemes.filter((s) => s.id !== schemeId) };
}

/** Título de uma seção ou bloco na árvore. */
export function nodeTitle(node: Section | Block, kind: "section" | "block"): string {
  if (kind === "section") return sectionDef(node.type)?.label ?? node.type;
  const def = blockDef(node.type);
  const raw = def?.titleField ? node.settings[def.titleField] : undefined;
  const name = typeof raw === "string" ? stripRich(raw) : "";
  const label = def?.label ?? node.type;
  return name ? `${label} – ${name}` : label;
}

export function schemeOf(c: ThemeContent, id: unknown): ColorScheme {
  return c.colorSchemes.find((s) => s.id === id) ?? c.colorSchemes[0];
}
