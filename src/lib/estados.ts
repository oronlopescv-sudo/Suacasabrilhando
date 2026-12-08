// Máquina de estados das reservas e rótulos — módulo neutro (servidor e cliente).
// O store do cliente re-exporta; as rotas de API importam daqui para não
// atravessarem código "use client".

export type Estado =
  | "pendente_pagamento" | "por_atribuir" | "aceite" | "confirmado" | "em_execucao"
  | "concluido" | "cancelado" | "recusado" | "em_disputa";
export type EstadoProfissional = "em_analise" | "aprovada" | "suspensa" | "recusada";

export const ESTADO_LABEL: Record<Estado, string> = {
  pendente_pagamento: "Pagamento pendente",
  por_atribuir: "Por atribuir",
  aceite: "Aceite",
  confirmado: "Confirmado",
  em_execucao: "Em execução",
  concluido: "Concluído",
  cancelado: "Cancelado",
  recusado: "Recusado",
  em_disputa: "Em disputa",
};

export const PROF_ESTADO_LABEL: Record<EstadoProfissional, string> = {
  em_analise: "Em análise",
  aprovada: "Aprovada",
  suspensa: "Suspensa",
  recusada: "Recusada",
};

export function pode(estadoAtual: Estado, para: Estado) {
  const mapa: Partial<Record<Estado, Estado[]>> = {
    pendente_pagamento: ["por_atribuir", "cancelado"],
    por_atribuir: ["aceite", "cancelado"],
    aceite: ["confirmado", "por_atribuir", "cancelado", "em_disputa"],
    confirmado: ["em_execucao", "cancelado", "em_disputa"],
    em_execucao: ["concluido", "em_disputa"],
    em_disputa: ["concluido", "cancelado"],
  };
  return mapa[estadoAtual]?.includes(para) ?? false;
}
