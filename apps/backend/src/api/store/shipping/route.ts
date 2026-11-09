import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

interface ShippingZoneQuote {
  state: string;
  region: "sudeste" | "sul" | "centro_oeste" | "nordeste" | "norte";
  pacPrice: number;
  sedexPrice: number;
  pacDays: string;
  sedexDays: string;
}

const REGIONAL_RATES: Record<string, ShippingZoneQuote> = {
  // SUDESTE
  SP: { state: "SP", region: "sudeste", pacPrice: 14.90, sedexPrice: 24.90, pacDays: "2 a 4 dias úteis", sedexDays: "1 a 2 dias úteis" },
  RJ: { state: "RJ", region: "sudeste", pacPrice: 18.90, sedexPrice: 29.90, pacDays: "3 a 5 dias úteis", sedexDays: "1 a 3 dias úteis" },
  MG: { state: "MG", region: "sudeste", pacPrice: 19.90, sedexPrice: 31.90, pacDays: "4 a 6 dias úteis", sedexDays: "2 a 3 dias úteis" },
  ES: { state: "ES", region: "sudeste", pacPrice: 20.90, sedexPrice: 32.90, pacDays: "4 a 6 dias úteis", sedexDays: "2 a 3 dias úteis" },
  // SUL
  PR: { state: "PR", region: "sul", pacPrice: 21.90, sedexPrice: 34.90, pacDays: "4 a 6 dias úteis", sedexDays: "2 a 3 dias úteis" },
  SC: { state: "SC", region: "sul", pacPrice: 22.90, sedexPrice: 36.90, pacDays: "4 a 7 dias úteis", sedexDays: "2 a 4 dias úteis" },
  RS: { state: "RS", region: "sul", pacPrice: 23.90, sedexPrice: 38.90, pacDays: "5 a 8 dias úteis", sedexDays: "2 a 4 dias úteis" },
  // CENTRO-OESTE
  DF: { state: "DF", region: "centro_oeste", pacPrice: 22.90, sedexPrice: 35.90, pacDays: "4 a 6 dias úteis", sedexDays: "2 a 3 dias úteis" },
  GO: { state: "GO", region: "centro_oeste", pacPrice: 23.90, sedexPrice: 36.90, pacDays: "4 a 7 dias úteis", sedexDays: "2 a 4 dias úteis" },
  MS: { state: "MS", region: "centro_oeste", pacPrice: 25.90, sedexPrice: 39.90, pacDays: "5 a 8 dias úteis", sedexDays: "3 a 5 dias úteis" },
  MT: { state: "MT", region: "centro_oeste", pacPrice: 27.90, sedexPrice: 42.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  // NORDESTE
  BA: { state: "BA", region: "nordeste", pacPrice: 26.90, sedexPrice: 42.90, pacDays: "5 a 8 dias úteis", sedexDays: "2 a 4 dias úteis" },
  PE: { state: "PE", region: "nordeste", pacPrice: 27.90, sedexPrice: 44.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  CE: { state: "CE", region: "nordeste", pacPrice: 28.90, sedexPrice: 45.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  RN: { state: "RN", region: "nordeste", pacPrice: 28.90, sedexPrice: 45.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  PB: { state: "PB", region: "nordeste", pacPrice: 28.90, sedexPrice: 45.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  AL: { state: "AL", region: "nordeste", pacPrice: 28.90, sedexPrice: 45.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  SE: { state: "SE", region: "nordeste", pacPrice: 28.90, sedexPrice: 45.90, pacDays: "6 a 9 dias úteis", sedexDays: "3 a 5 dias úteis" },
  PI: { state: "PI", region: "nordeste", pacPrice: 29.90, sedexPrice: 47.90, pacDays: "7 a 10 dias úteis", sedexDays: "3 a 5 dias úteis" },
  MA: { state: "MA", region: "nordeste", pacPrice: 29.90, sedexPrice: 47.90, pacDays: "7 a 10 dias úteis", sedexDays: "3 a 5 dias úteis" },
  // NORTE
  PA: { state: "PA", region: "norte", pacPrice: 32.90, sedexPrice: 52.90, pacDays: "7 a 12 dias úteis", sedexDays: "3 a 6 dias úteis" },
  AM: { state: "AM", region: "norte", pacPrice: 34.90, sedexPrice: 56.90, pacDays: "8 a 14 dias úteis", sedexDays: "4 a 7 dias úteis" },
  RO: { state: "RO", region: "norte", pacPrice: 33.90, sedexPrice: 54.90, pacDays: "8 a 13 dias úteis", sedexDays: "4 a 6 dias úteis" },
  AC: { state: "AC", region: "norte", pacPrice: 36.90, sedexPrice: 58.90, pacDays: "9 a 15 dias úteis", sedexDays: "4 a 7 dias úteis" },
  TO: { state: "TO", region: "norte", pacPrice: 29.90, sedexPrice: 48.90, pacDays: "6 a 10 dias úteis", sedexDays: "3 a 5 dias úteis" },
  AP: { state: "AP", region: "norte", pacPrice: 35.90, sedexPrice: 57.90, pacDays: "8 a 14 dias úteis", sedexDays: "4 a 7 dias úteis" },
  RR: { state: "RR", region: "norte", pacPrice: 38.90, sedexPrice: 62.90, pacDays: "9 a 16 dias úteis", sedexDays: "4 a 7 dias úteis" },
};

function resolveStateFromCep(cleanCep: string): string {
  const prefix = parseInt(cleanCep.slice(0, 5), 10);
  if (prefix >= 1000 && prefix <= 19999) return "SP";
  if (prefix >= 20000 && prefix <= 28999) return "RJ";
  if (prefix >= 29000 && prefix <= 29999) return "ES";
  if (prefix >= 30000 && prefix <= 39999) return "MG";
  if (prefix >= 40000 && prefix <= 48999) return "BA";
  if (prefix >= 49000 && prefix <= 49999) return "SE";
  if (prefix >= 50000 && prefix <= 56999) return "PE";
  if (prefix >= 57000 && prefix <= 57999) return "AL";
  if (prefix >= 58000 && prefix <= 58999) return "PB";
  if (prefix >= 59000 && prefix <= 59999) return "RN";
  if (prefix >= 60000 && prefix <= 63999) return "CE";
  if (prefix >= 64000 && prefix <= 64999) return "PI";
  if (prefix >= 65000 && prefix <= 65999) return "MA";
  if (prefix >= 66000 && prefix <= 68899) return "PA";
  if (prefix >= 68900 && prefix <= 68999) return "AP";
  if (prefix >= 69000 && prefix <= 69299) return "AM";
  if (prefix >= 69300 && prefix <= 69399) return "RR";
  if (prefix >= 69400 && prefix <= 69899) return "AM";
  if (prefix >= 69900 && prefix <= 69999) return "AC";
  if (prefix >= 70000 && prefix <= 72799) return "DF";
  if (prefix >= 72800 && prefix <= 72999) return "GO";
  if (prefix >= 73000 && prefix <= 73699) return "DF";
  if (prefix >= 73700 && prefix <= 76799) return "GO";
  if (prefix >= 76800 && prefix <= 76999) return "RO";
  if (prefix >= 77000 && prefix <= 77999) return "TO";
  if (prefix >= 78000 && prefix <= 78899) return "MT";
  if (prefix >= 79000 && prefix <= 79999) return "MS";
  if (prefix >= 80000 && prefix <= 87999) return "PR";
  if (prefix >= 88000 && prefix <= 89999) return "SC";
  if (prefix >= 90000 && prefix <= 99999) return "RS";
  return "SP";
}

async function fetchViaCep(cleanCep: string) {
  try {
    const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
      headers: { "User-Agent": "AvallioShop/1.0" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.erro) return null;
    return {
      cep: data.cep || cleanCep,
      street: data.logradouro || "",
      neighborhood: data.bairro || "",
      city: data.localidade || "",
      state: data.uf ? data.uf.toUpperCase() : "",
      ibge: data.ibge || "",
    };
  } catch {
    return null;
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as {
    postal_code?: string;
    subtotal?: number;
    weight_kg?: number;
  };

  const rawCep = String(body?.postal_code || "").trim();
  const cleanCep = rawCep.replace(/\D/g, "");

  if (cleanCep.length !== 8) {
    res.status(400).json({
      error: "CEP inválido. O CEP deve conter exatamente 8 dígitos.",
    });
    return;
  }

  // Busca dados de endereço via ViaCEP com fallback
  let address = await fetchViaCep(cleanCep);
  const state = address?.state || resolveStateFromCep(cleanCep);

  if (!address) {
    address = {
      cep: `${cleanCep.slice(0, 5)}-${cleanCep.slice(5)}`,
      street: "",
      neighborhood: "",
      city: "",
      state,
      ibge: "",
    };
  }

  const quote = REGIONAL_RATES[state] || REGIONAL_RATES.SP;
  const subtotal = Number(body?.subtotal || 0);
  const FREE_SHIPPING_THRESHOLD = 199.0;
  const isFreeEligible = subtotal >= FREE_SHIPPING_THRESHOLD;

  const pacAmount = isFreeEligible ? 0.0 : quote.pacPrice;
  const sedexAmount = quote.sedexPrice;

  const formatBRL = (val: number) =>
    `R$ ${val.toFixed(2).replace(".", ",")}`;

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  res.json({
    postal_code: cleanCep,
    formatted_cep: `${cleanCep.slice(0, 5)}-${cleanCep.slice(5)}`,
    address,
    rates: [
      {
        id: "pac",
        name: isFreeEligible ? "Frete Grátis (Econômico)" : "Entrega Econômica (PAC)",
        service: "PAC",
        price: pacAmount,
        price_formatted: isFreeEligible ? "Grátis" : formatBRL(pacAmount),
        days: quote.pacDays,
        is_free: isFreeEligible,
        highlight: isFreeEligible,
      },
      {
        id: "sedex",
        name: "Entrega Expressa (SEDEX)",
        service: "SEDEX",
        price: sedexAmount,
        price_formatted: formatBRL(sedexAmount),
        days: quote.sedexDays,
        is_free: false,
        highlight: false,
      },
    ],
    free_shipping: {
      threshold: FREE_SHIPPING_THRESHOLD,
      threshold_formatted: formatBRL(FREE_SHIPPING_THRESHOLD),
      remaining: remainingForFree,
      remaining_formatted: formatBRL(remainingForFree),
      achieved: isFreeEligible,
    },
  });
}

