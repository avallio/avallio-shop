import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { cep } = req.params;
  const cleanCep = String(cep || "").replace(/\D/g, "");

  if (cleanCep.length !== 8) {
    res.status(400).json({ error: "CEP inválido. O CEP deve conter 8 dígitos." });
    return;
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
      headers: { "User-Agent": "AvallioShop/1.0" },
      signal: AbortSignal.timeout(3500),
    });

    if (response.ok) {
      const data = await response.json();
      if (!data.erro) {
        res.json({
          valid: true,
          cep: data.cep || cleanCep,
          street: data.logradouro || "",
          neighborhood: data.bairro || "",
          city: data.localidade || "",
          state: data.uf ? data.uf.toUpperCase() : "",
          ibge: data.ibge || "",
          complement: data.complemento || "",
        });
        return;
      }
    }
  } catch (e) {
    // Fallback to BrasilAPI
  }

  try {
    const brasilApiResponse = await fetch(
      `https://brasilapi.com.br/api/cep/v2/${cleanCep}`,
      {
        headers: { "User-Agent": "AvallioShop/1.0" },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (brasilApiResponse.ok) {
      const bdata = await brasilApiResponse.json();
      res.json({
        valid: true,
        cep: bdata.cep || cleanCep,
        street: bdata.street || "",
        neighborhood: bdata.neighborhood || "",
        city: bdata.city || "",
        state: bdata.state ? bdata.state.toUpperCase() : "",
        ibge: bdata.ibge || "",
        complement: "",
      });
      return;
    }
  } catch {}

  res.status(404).json({ error: "CEP não encontrado." });
}

