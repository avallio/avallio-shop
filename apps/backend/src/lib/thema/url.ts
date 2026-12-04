/** Aceita endereço vazio, caminho interno, âncora, http(s), mailto e tel. Recusa o resto (por exemplo javascript:). */
export function isSafeUrl(value: string): boolean {
  const v = value.trim();
  if (v === "") return true;
  if (v.length > 300) return false;
  if (/[\u0000-\u001f\u007f\s]/.test(v)) return false;
  if (v.startsWith("//")) return false;
  if (v.startsWith("/") || v.startsWith("#")) return true;
  return /^(https?:\/\/[^\s/]+|mailto:[^\s]+|tel:[+\d()\-.]+)/i.test(v);
}

/** Endereço seguro para usar num href. Qualquer coisa estranha vira "#". */
export function safeHref(value: string): string {
  const v = value.trim();
  return v !== "" && isSafeUrl(v) ? v : "#";
}

/** Imagem: um dos fundos prontos (ph:...), a foto de um produto da loja (product:N) ou um endereço https. */
/** Imagens prontas antigas (fundos e produtos). Temas salvos com elas continuam válidos. */
export function isLegacyImage(value: string): boolean {
  return /^ph:(blue|green|sand|dark|none)$/.test(value) || /^product:[1-8]$/.test(value);
}

/** Logo do tema: vazio (sem logo) ou um PNG/JPG enviado, em data URL. */
export function isSafeLogo(value: string): boolean {
  if (value === "") return true;
  return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export function isSafeImage(value: string): boolean {
  if (/^ph:(blue|green|sand|dark|none)$/.test(value)) return true;
  if (/^product:[1-8]$/.test(value)) return true;
  return value.length <= 300 && /^https:\/\/[^\s/]+\/?[^\s]*$/i.test(value);
}
