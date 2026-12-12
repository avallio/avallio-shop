// Valida e normaliza o conteúdo do tema. É a barreira entre o navegador e a gravação:
// o que vem do cliente nunca é confiável, então tudo é conferido aqui.
import { DEFAULT_COPY, RETIRED_SETTINGS, RETIRED_SETTING_PREFIXES, SETTINGS_GROUPS, blockDef, defaultsFor, isValueField, sectionDef } from "./schema";
import { TEMPLATE_KEYS } from "./templates";
import { defaultLoginTemplate } from "./seed";
import { isLegacyImage, isSafeImage, isSafeLogo, isSafeUrl } from "./url";
import type { ColorScheme, Field, Group, Menu, MenuItem, Section, ThemeContent, Value, Values } from "./types";

export type ValidationResult = { ok: true; content: ThemeContent } | { ok: false; errors: string[] };

const MAX_JSON = 5_000_000;
const MAX_SECTIONS = 40;
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const HANDLE_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const CONTROL_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function checkValue(f: Exclude<Field, { kind: "heading" }>, v: unknown, schemeIds: string[]): string | null {
  switch (f.kind) {
    case "text":
    case "textarea":
    case "richtext":
    case "css":
      if (typeof v !== "string") return "precisa ser um texto";
      if (v.length > f.max) return `passa de ${f.max} caracteres`;
      if (CONTROL_RE.test(v)) return "tem caracteres inválidos";
      if (f.kind === "text" && v.includes("\n")) return "não pode ter quebra de linha";
      return null;
    case "link":
      if (typeof v !== "string") return "precisa ser um texto";
      return isSafeUrl(v) ? null : "não é um endereço permitido (use caminho interno, http, https, mailto ou tel)";
    case "select":
      if (typeof v !== "string") return "tem uma opção que não existe";
      if (f.options.some((o) => o.value === v)) return null;
      // Menu do tema: vazio (nenhum) ou um identificador de menu; a existência é conferida na loja.
      if (f.dynamic === "menus") return v === "" || ID_RE.test(v) ? null : "tem um menu que não existe";
      // Coleção da loja: o formato do identificador basta aqui; a existência é conferida pelo servidor ao salvar.
      return f.dynamic === "collections" && HANDLE_RE.test(v) ? null : "tem uma opção que não existe";
    case "segmented":
      return typeof v === "string" && f.options.some((o) => o.value === v) ? null : "tem uma opção que não existe";
    case "slider":
      if (typeof v !== "number" || !Number.isFinite(v)) return "precisa ser um número";
      return v >= f.min && v <= f.max ? null : `fica fora do limite (${f.min} a ${f.max})`;
    case "checkbox":
      return typeof v === "boolean" ? null : "precisa ser verdadeiro ou falso";
    case "color":
      return typeof v === "string" && HEX_RE.test(v) ? null : "precisa ser uma cor no formato #RRGGBB";
    case "colorScheme":
      return typeof v === "string" && schemeIds.includes(v) ? null : "usa um esquema de cores que não existe";
    case "image":
      return typeof v === "string" && isSafeImage(v) ? null : "precisa ser um fundo pronto ou um endereço https";
    case "logo":
      return typeof v === "string" && (isSafeLogo(v) || isLegacyImage(v)) ? null : "precisa ser uma imagem .png ou .jpg";
  }
}

/** Confere os valores de um conjunto de campos e completa o que faltar com o padrão. */
function normalizeValues(fields: Field[], raw: unknown, where: string, schemeIds: string[], errors: string[]): Values {
  if (!isObj(raw)) {
    errors.push(`${where}: as configurações precisam ser um objeto.`);
    return defaultsFor(fields);
  }
  const known = new Set(fields.filter(isValueField).map((f) => f.id));
  const retired = (k: string) => RETIRED_SETTINGS.includes(k) || RETIRED_SETTING_PREFIXES.some((p) => k.startsWith(p));
  for (const k of Object.keys(raw)) if (!known.has(k) && !retired(k)) errors.push(`${where}: o campo "${k}" não existe.`);
  const out: Values = {};
  for (const f of fields) {
    if (!isValueField(f)) continue;
    const v = f.id in raw ? raw[f.id] : f.default;
    const problem = checkValue(f, v, schemeIds);
    if (problem) {
      errors.push(`${where}: "${f.label}" ${problem}.`);
      out[f.id] = f.default as Value;
    } else out[f.id] = v as Value;
  }
  return out;
}

function normalizeSections(group: Group, raw: unknown, where: string, schemeIds: string[], seen: Set<string>, errors: string[]): Section[] {
  if (!Array.isArray(raw)) {
    errors.push(`${where}: precisa ser uma lista.`);
    return [];
  }
  if (raw.length > MAX_SECTIONS) errors.push(`${where}: no máximo ${MAX_SECTIONS} seções.`);
  const out: Section[] = [];
  for (const [i, s] of raw.entries()) {
    if (!isObj(s)) {
      errors.push(`${where} #${i + 1}: seção inválida.`);
      continue;
    }
    const def = typeof s.type === "string" ? sectionDef(s.type) : undefined;
    if (!def) {
      errors.push(`${where} #${i + 1}: tipo de seção "${String(s.type)}" não existe.`);
      continue;
    }
    const label = `${where} › ${def.label}`;
    if (!def.allowedIn.includes(group)) errors.push(`${label}: este tipo de seção não pode ficar em "${where}".`);
    if (typeof s.id !== "string" || !ID_RE.test(s.id)) errors.push(`${label}: identificador inválido.`);
    else if (seen.has(s.id)) errors.push(`${label}: identificador repetido (${s.id}).`);
    else seen.add(s.id);
    if (typeof s.hidden !== "boolean") errors.push(`${label}: "hidden" precisa ser verdadeiro ou falso.`);
    if (def.fixed && s.hidden === true) errors.push(`${label}: esta seção não pode ser ocultada.`);

    const blocksRaw = s.blocks === undefined ? [] : s.blocks;
    const blocks: Section["blocks"] = [];
    if (!Array.isArray(blocksRaw)) errors.push(`${label}: "blocks" precisa ser uma lista.`);
    else {
      const rule = def.blocks;
      if (blocksRaw.length > 0 && !rule) errors.push(`${label}: esta seção não aceita blocos.`);
      if (rule && blocksRaw.length > rule.max) errors.push(`${label}: no máximo ${rule.max} blocos.`);
      for (const [bi, b] of blocksRaw.entries()) {
        if (!isObj(b)) {
          errors.push(`${label} bloco #${bi + 1}: inválido.`);
          continue;
        }
        const bdef = typeof b.type === "string" ? blockDef(b.type) : undefined;
        if (!bdef || !rule?.types.includes(b.type as string)) {
          errors.push(`${label} bloco #${bi + 1}: tipo "${String(b.type)}" não é aceito aqui.`);
          continue;
        }
        const bl = `${label} › ${bdef.label} #${bi + 1}`;
        if (typeof b.id !== "string" || !ID_RE.test(b.id)) errors.push(`${bl}: identificador inválido.`);
        else if (seen.has(b.id)) errors.push(`${bl}: identificador repetido (${b.id}).`);
        else seen.add(b.id);
        if (typeof b.hidden !== "boolean") errors.push(`${bl}: "hidden" precisa ser verdadeiro ou falso.`);
        blocks.push({
          id: String(b.id),
          type: bdef.type,
          hidden: b.hidden === true,
          settings: normalizeValues(bdef.fields, b.settings, bl, schemeIds, errors),
        });
      }
    }
    out.push({
      id: String(s.id),
      type: def.type,
      hidden: s.hidden === true,
      settings: normalizeValues(def.fields, s.settings, label, schemeIds, errors),
      blocks,
    });
  }
  return out;
}

function count(list: Section[], type: string): number {
  return list.filter((s) => s.type === type).length;
}

const MAX_MENUS = 20;
const MAX_MENU_ITEMS = 30;

/** Menus do tema: nome e páginas de cada um. Tema salvo sem menus começa com nenhum. */
function normalizeMenus(raw: unknown, errors: string[]): Menu[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    errors.push("Os menus precisam ser uma lista.");
    return [];
  }
  if (raw.length > MAX_MENUS) {
    errors.push(`Use no máximo ${MAX_MENUS} menus.`);
    return [];
  }
  const out: Menu[] = [];
  const ids = new Set<string>();
  for (const [i, m] of raw.entries()) {
    const where = `Menu #${i + 1}`;
    if (!isObj(m) || typeof m.id !== "string" || !ID_RE.test(m.id) || typeof m.name !== "string" || m.name.trim() === "" || m.name.length > 40 || CONTROL_RE.test(m.name)) {
      errors.push(`${where}: identificador ou nome inválido.`);
      continue;
    }
    if (ids.has(m.id)) {
      errors.push(`${where}: identificador repetido.`);
      continue;
    }
    ids.add(m.id);
    if (!Array.isArray(m.items) || m.items.length > MAX_MENU_ITEMS) {
      errors.push(`${where}: as páginas precisam ser uma lista de até ${MAX_MENU_ITEMS}.`);
      continue;
    }
    const items: MenuItem[] = [];
    for (const [j, it] of m.items.entries()) {
      if (
        !isObj(it) ||
        typeof it.id !== "string" ||
        !ID_RE.test(it.id) ||
        typeof it.label !== "string" ||
        it.label.trim() === "" ||
        it.label.length > 60 ||
        CONTROL_RE.test(it.label) ||
        typeof it.link !== "string" ||
        !isSafeUrl(it.link)
      ) {
        errors.push(`${where}, página #${j + 1}: rótulo ou link inválido.`);
        continue;
      }
      items.push({ id: it.id, label: it.label, link: it.link });
    }
    out.push({ id: m.id, name: m.name, items });
  }
  return out;
}

export function validateContent(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isObj(input)) return { ok: false, errors: ["O conteúdo do tema precisa ser um objeto."] };
  let size = 0;
  try {
    size = JSON.stringify(input).length;
  } catch {
    return { ok: false, errors: ["O conteúdo do tema não pôde ser lido."] };
  }
  if (size > MAX_JSON) return { ok: false, errors: ["O conteúdo do tema é grande demais."] };

  if (!Number.isInteger(input.version) || (input.version as number) < 0) errors.push("A versão precisa ser um número inteiro.");

  // esquemas de cores
  const schemes: ColorScheme[] = [];
  const schemeIds: string[] = [];
  if (!Array.isArray(input.colorSchemes) || input.colorSchemes.length < 1 || input.colorSchemes.length > 8) {
    errors.push("É preciso ter de 1 a 8 esquemas de cores.");
  } else {
    for (const [i, s] of input.colorSchemes.entries()) {
      if (!isObj(s) || typeof s.id !== "string" || !ID_RE.test(s.id) || typeof s.name !== "string" || s.name.length < 1 || s.name.length > 30) {
        errors.push(`Esquema de cores #${i + 1}: identificador ou nome inválido.`);
        continue;
      }
      if (schemeIds.includes(s.id)) {
        errors.push(`Esquema de cores #${i + 1}: identificador repetido.`);
        continue;
      }
      const colors = ["bg", "text", "accent", "buttonBg", "buttonText"] as const;
      const bad = colors.filter((k) => typeof s[k] !== "string" || !HEX_RE.test(s[k] as string));
      if (bad.length) errors.push(`Esquema "${s.name}": cor inválida em ${bad.join(", ")} (use #RRGGBB).`);
      schemeIds.push(s.id);
      schemes.push({
        id: s.id,
        name: s.name,
        bg: String(s.bg),
        text: String(s.text),
        accent: String(s.accent),
        buttonBg: String(s.buttonBg),
        buttonText: String(s.buttonText),
      });
    }
  }

  // configurações globais
  const themeFields = SETTINGS_GROUPS.flatMap((g) => g.fields);
  const settings = normalizeValues(themeFields, input.settings, "Configurações do tema", schemeIds, errors);

  // textos padrão
  const copy: Record<string, string> = {};
  if (!isObj(input.copy)) errors.push("Os textos padrão precisam ser um objeto.");
  else {
    for (const k of Object.keys(input.copy)) if (!(k in DEFAULT_COPY)) errors.push(`Texto padrão "${k}" não existe.`);
    for (const k of Object.keys(DEFAULT_COPY)) {
      const v = k in input.copy ? input.copy[k] : DEFAULT_COPY[k];
      if (typeof v !== "string" || v.length < 1 || v.length > 60 || CONTROL_RE.test(v) || v.includes("\n")) {
        errors.push(`Texto padrão "${k}": use de 1 a 60 caracteres, em uma linha.`);
        copy[k] = DEFAULT_COPY[k];
      } else copy[k] = v;
    }
  }

  // seções
  const seen = new Set<string>();
  const header = normalizeSections("header", input.header, "Cabeçalho", schemeIds, seen, errors);
  const footer = normalizeSections("footer", input.footer, "Rodapé", schemeIds, seen, errors);
  if (count(header, "header") !== 1) errors.push("O cabeçalho precisa ter exatamente uma seção de cabeçalho.");
  if (count(footer, "footer") !== 1) errors.push("O rodapé precisa ter exatamente uma seção de rodapé.");

  const templates: Record<string, Section[]> = {};
  if (!isObj(input.templates)) errors.push("Os modelos de página precisam ser um objeto.");
  else {
    for (const k of Object.keys(input.templates)) if (!TEMPLATE_KEYS.includes(k)) errors.push(`Modelo de página "${k}" não existe.`);
    for (const key of TEMPLATE_KEYS) {
      if (!(key in input.templates)) {
        // Temas salvos antes do modelo de login ganham o modelo padrão, para continuarem salvando.
        if (key === "login") {
          templates[key] = defaultLoginTemplate();
          continue;
        }
        errors.push(`Falta o modelo de página "${key}".`);
        templates[key] = [];
        continue;
      }
      const list = normalizeSections("template", input.templates[key], `Modelo ${key}`, schemeIds, seen, errors);
      const mains = count(list, "main-content");
      if (key === "index" ? mains > 1 : mains !== 1) errors.push(`Modelo ${key}: precisa ter ${key === "index" ? "no máximo" : "exatamente"} uma seção de conteúdo principal.`);
      templates[key] = list;
    }
  }

  const menus = normalizeMenus(input.menus, errors);

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    content: { version: input.version as number, menus, header, footer, templates, settings, colorSchemes: schemes, copy },
  };
}
