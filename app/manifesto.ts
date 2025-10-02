// Representa cada linha bruta da planilha importada
export interface Manifesto {
  Manifesto: string;
  Status: string;
  Rota?: string;
  "Cidade Destino"?: string;
  "Data de emissão"?: string;
  Transportadora?: string;
  prazo?: string; // <- campo adicionado
}

// Representa o manifesto consolidado (1 por ID único)
export interface ManifestoConsolidado {
  id: string;
  displayId: string;
  rota?: string;
  cidade?: string;
  emissao?: string;
  transportadora?: string;
  prazo?: string; // <- campo adicionado
  statusFinal: "entregue" | "não entregue" | "em rota" | "abortada" | "outro";
}
