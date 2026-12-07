// Catálogo e regras de preço partilhados entre o browser e o servidor.
// O servidor usa estes valores para calcular o total antes de criar a cobrança Stripe.
import type { Servico } from "@/lib/store";

export const SERVICOS_INICIAIS: Servico[] = [
    { slug: "limpeza-domestica", nome: "Limpeza doméstica", sub: "Casas e apartamentos", categoria: "domestica", precoBase: 4500, duracaoH: 3, opcoes: [{ id: "frigorifico", nome: "Interior do frigorífico", preco: 1500 }, { id: "janelas", nome: "Janelas", preco: 2000 }], ativo: true },
  { slug: "limpeza-escritorio", nome: "Limpeza de escritório", sub: "Escritórios e lojas", categoria: "empresarial", precoBase: 6000, duracaoH: 3, opcoes: [{ id: "copa", nome: "Copa e cozinha", preco: 1000 }], ativo: true },
  { slug: "limpeza-profunda", nome: "Limpeza profunda", sub: "Após obras e mudanças", categoria: "profunda", precoBase: 9500, duracaoH: 6, opcoes: [{ id: "paredes", nome: "Lavagem de paredes", preco: 3000 }], ativo: true },
  { slug: "alojamento-local", nome: "Preparação de alojamento local", sub: "Preparação de apartamentos", categoria: "alojamento", precoBase: 5500, duracaoH: 3, opcoes: [{ id: "roupa", nome: "Lavandaria de roupa de cama", preco: 2000 }], ativo: true },
];

export const PROMOS_INICIAIS = [{ codigo: "BEMVINDO10", percent: 10, validade: "2026-12-31", ativo: true }];

// Regra de preço (aplicada sempre sobre os dados guardados, nunca sobre valores enviados pelo ecrã).
export function calcularPreco(servico: Servico, opcoesIds: string[], area: number, promoPercent = 0) {
  const multiplicador = area <= 60 ? 1 : area <= 120 ? 1.3 : 1.6;
  const opcoes = servico.opcoes.filter((o) => opcoesIds.includes(o.id));
  const base = Math.round(servico.precoBase * multiplicador);
  const extras = opcoes.reduce((s, o) => s + o.preco, 0);
  const subtotal = base + extras;
  const desconto = Math.round((subtotal * promoPercent) / 100);
  return { total: subtotal - desconto, desconto, opcoes, multiplicador };
}
