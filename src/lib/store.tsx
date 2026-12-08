"use client";
// Estado da aplicação: TODO o dado real vem do servidor (/api/sync) e toda a
// acção guarda no servidor antes de actualizar o ecrã. Nada fica em dados de
// sem servidor, os ecrãs ficam honestamente vazios.

import { calcularPreco } from "@/lib/catalogo";
export { calcularPreco };
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CONTEUDO_PADRAO, type ConteudoSite, type SlideConteudo, type PassoConteudo, type BeneficioConteudo, type PerguntaConteudo, type ContactosConteudo } from "@/lib/conteudo";

// O conteúdo do sítio (carrossel, textos, FAQ, contactos) vem do servidor
// (/api/sync, chave site_conteudo); os padrões do ficheiro são o fallback.
export type { ConteudoSite, SlideConteudo, PassoConteudo, BeneficioConteudo, PerguntaConteudo, ContactosConteudo };
function normalizarConteudo(v: unknown): ConteudoSite {
  const d = CONTEUDO_PADRAO;
  if (!v || typeof v !== "object") return d;
  const c = v as Partial<ConteudoSite>;
  const lista = (a: unknown) => (Array.isArray(a) ? a : null);
  return {
    slides: lista(c.slides)?.filter((s: unknown) => s && (s as SlideConteudo).titulo).map((s: unknown) => ({ titulo: String((s as SlideConteudo).titulo), imagem: String((s as SlideConteudo).imagem ?? ""), destaque: String((s as SlideConteudo).destaque ?? ""), texto: String((s as SlideConteudo).texto ?? "") })) ?? d.slides,
    passos: lista(c.passos)?.filter((p: unknown) => p && (p as PassoConteudo).titulo).map((p: unknown) => ({ titulo: String((p as PassoConteudo).titulo), texto: String((p as PassoConteudo).texto ?? ""), icone: String((p as PassoConteudo).icone ?? "lista") })) ?? d.passos,
    beneficios: lista(c.beneficios)?.filter((b: unknown) => b && (b as BeneficioConteudo).titulo).map((b: unknown) => ({ titulo: String((b as BeneficioConteudo).titulo), texto: String((b as BeneficioConteudo).texto ?? ""), icone: String((b as BeneficioConteudo).icone ?? "check") })) ?? d.beneficios,
    faq: lista(c.faq)?.filter((f: unknown) => f && (f as PerguntaConteudo).pergunta).map((f: unknown) => ({ pergunta: String((f as PerguntaConteudo).pergunta), resposta: String((f as PerguntaConteudo).resposta ?? "") })) ?? d.faq,
    contactos: { ...d.contactos, ...((c.contactos && typeof c.contactos === "object") ? c.contactos as ContactosConteudo : {}) },
  };
}

export type Role = "cliente" | "profissional" | "admin";
export type Opcao = { id: string; nome: string; preco: number };
export type Servico = { slug: string; nome: string; sub: string; categoria: string; precoBase: number; duracaoH: number; opcoes: Opcao[]; ativo: boolean };
export type Profissional = { id: string; nome: string; email: string; telefone: string; zona: string; apresentacao: string; estado: EstadoProfissional; avaliacao: number };
export type Historico = { de: Estado | null; para: Estado; quando: string; quem: string };
export type Reserva = {
  id: string; clienteEmail: string; servico: string; opcoes: string[]; data: string; hora: string;
  morada: string; tipoImovel: string; area: number; instrucoes: string; precoCent: number; comissaoCent: number;
  profissionalId: string | null; estado: Estado; avaliacao: { nota: number; comentario: string } | null;
  historico: Historico[]; criadaEm: string; recusadasPor: string[];
  stripeSessionId?: string | null; pagamentoEstado?: string | null;
};
export type Pagamento = { id: string; reservaId: string; bruto: number; taxas: number; comissao: number; liquido: number; estado: "pago" | "reembolsado"; data: string; metodo?: "stripe" | "teste" };
export type Promo = { codigo: string; percent: number; validade: string; ativo: boolean };
export type Utilizador = { email: string; password: string; nome: string; telefone: string; role: Role; workerId?: string };
export type Comentario = { id: string; autor: string; texto: string; quando: string };
export type ItemGaleria = { id: string; titulo: string; legenda: string; imagem: string; comentarios: Comentario[] };
export type Mensagem = { id: string; de: Role; para: Role; texto: string; quando: string };
export type Notificacao = { id: string; texto: string; lida: boolean; quando: string };
export type Morada = { id: string; titulo: string; morada: string; tipoImovel: string; area: number | null; instrucoes: string };

export type Estado_ = {
  utilizadores: Utilizador[];
  sessaoEmail: string | null;
  servicos: Servico[];
  profissionais: Profissional[];
  reservas: Reserva[];
  pagamentos: Pagamento[];
  promos: Promo[];
  favoritos: string[];
  comissaoPercent: number;
  mensagens: Mensagem[];
  notificacoes: Notificacao[];
  notificacoesNovas: number;
  moradas: Morada[];
  galeria: ItemGaleria[];
  conteudo: ConteudoSite;
};

const VAZIO: Estado_ = {
  utilizadores: [], sessaoEmail: null, servicos: [], profissionais: [], reservas: [],
  pagamentos: [], promos: [], favoritos: [], comissaoPercent: 15, mensagens: [], notificacoes: [], notificacoesNovas: 0, moradas: [], galeria: [],
  conteudo: CONTEUDO_PADRAO,
};

// Máquina de estados vive em lib/estados (módulo neutro): as rotas de servidor
// importam daí; os componentes do cliente usam via re-export.
import type { Estado, EstadoProfissional } from "@/lib/estados";
import { pode, ESTADO_LABEL, PROF_ESTADO_LABEL } from "@/lib/estados";
export type { Estado, EstadoProfissional } from "@/lib/estados";
export { pode, ESTADO_LABEL, PROF_ESTADO_LABEL } from "@/lib/estados";

export const HORAS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

function agora() { return new Date().toISOString(); }
function novoId(prefixo: string) { return `${prefixo}${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }

const ESTADOS_ATIVOS: Estado[] = ["pendente_pagamento", "por_atribuir", "aceite", "confirmado", "em_execucao"];
export function horaOcupada(estado: Estado_, data: string, hora: string) {
  return estado.reservas.some((r) => r.data === data && r.hora === hora && ESTADOS_ATIVOS.includes(r.estado));
}

type Acoes = {
  pronto: boolean;
  estado: Estado_;
  sessao: Utilizador | null;
  login: (email: string, password: string) => Promise<{ ok: true; role: Role } | { ok: false; erro: string }>;
  logout: () => Promise<void>;
  registar: (dados: { nome: string; email: string; telefone: string; password: string }) => Promise<{ ok: true } | { ok: false; erro: string }>;
  atualizarPerfil: (nome: string, telefone: string, extra?: { zona?: string; apresentacao?: string }) => Promise<boolean>;
  confirmarReserva: (dados: Omit<Reserva, "id" | "clienteEmail" | "precoCent" | "comissaoCent" | "profissionalId" | "estado" | "avaliacao" | "historico" | "criadaEm" | "recusadasPor" | "stripeSessionId">, promoCodigo: string, pagamentoRef?: string) => Promise<{ ok: true; id: string } | { ok: false; erro: string }>;
  mudarEstado: (id: string, para: Estado, quem: string) => Promise<boolean>;
  cancelarReserva: (id: string) => Promise<boolean>;
  avaliar: (id: string, nota: number, comentario: string) => Promise<boolean>;
  toggleFavorito: (slug: string) => Promise<void>;
  aceitarReserva: (id: string) => Promise<boolean>;
  recusarReserva: (id: string) => Promise<void>;
  libertarReserva: (id: string) => Promise<boolean>;
  atribuirProfissional: (id: string, profissionalId: string) => Promise<boolean>;
  reembolsar: (pagamentoId: string) => Promise<void>;
  alterarProfissional: (id: string, estado: EstadoProfissional) => Promise<void>;
  guardarServico: (slug: string, dados: Partial<Pick<Servico, "precoBase" | "duracaoH" | "ativo" | "nome" | "sub">>) => Promise<boolean>;
  adicionarServico: (nome: string, precoEuros: number, duracaoH: number, categoria: string) => Promise<void>;
  criarPromo: (codigo: string, percent: number, validade: string) => Promise<{ ok: true } | { ok: false; erro: string }>;
  alternarPromo: (codigo: string) => Promise<void>;
  removerPromo: (codigo: string) => Promise<void>;
  definirComissao: (percent: number) => Promise<void>;
  enviarMensagem: (texto: string, para: Role) => Promise<void>;
  notificar: (texto: string) => void;
  comentarGaleria: (itemId: string, texto: string) => Promise<boolean>;
  removerComentario: (itemId: string, comentarioId: string) => Promise<void>;
  guardarMorada: (dados: { titulo: string; morada: string; tipoImovel?: string; area?: number | null; instrucoes?: string }) => Promise<boolean>;
  apagarMorada: (id: string) => Promise<void>;
  marcarNotificacoesLidas: () => Promise<void>;
  guardarConteudo: (conteudo: ConteudoSite) => Promise<boolean>;
  candidatarProfissional: (dados: { nome: string; email: string; telefone: string; password: string; zona: string; apresentacao: string }) => Promise<{ ok: true } | { ok: false; erro: string }>;
};

const Contexto = createContext<Acoes | null>(null);

async function post(rota: string, corpo: Record<string, unknown>): Promise<{ ok: boolean; dados: Record<string, unknown> }> {
  try {
    const res = await fetch(rota, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    const dados = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: res.ok && dados.ok !== false, dados };
  } catch {
    return { ok: false, dados: { erro: "Sem ligação ao servidor. Tente de novo." } };
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado_>(VAZIO);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const res = await fetch("/api/sync", { cache: "no-store" });
        const dados = await res.json();
        if (vivo && res.ok) setEstado({ ...VAZIO, ...dados, conteudo: normalizarConteudo(dados.conteudo) });
      } catch {
        /* sem servidor: os ecrãs mostram o estado vazio */
      }
      if (vivo) setPronto(true);
    })();
    return () => { vivo = false; };
  }, []);

  const atualizar = useCallback((fn: (e: Estado_) => Estado_) => setEstado((e) => fn(e)), []);

  const sessao = useMemo(() => estado.utilizadores.find((u) => u.email === estado.sessaoEmail) ?? null, [estado]);

  const acoes: Acoes = useMemo(() => {
    const notificar = (e: Estado_, texto: string) => ({ ...e, notificacoes: [{ id: "local" + agora(), texto: `${new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })} · ${texto}`, lida: false, quando: agora() }, ...e.notificacoes].slice(0, 25) });

    return {
      pronto,
      estado,
      sessao,
      login: async (email, password) => {
        const r = await post("/api/conta/entrar", { email, password });
        if (!r.ok) return { ok: false, erro: String(r.dados.erro ?? "Não foi possível entrar.") };
        const emailLimpo = email.trim().toLowerCase();
        atualizar((e) => {
          const ja = e.utilizadores.some((u) => u.email === emailLimpo);
          return {
            ...e,
            sessaoEmail: emailLimpo,
            utilizadores: ja ? e.utilizadores : [...e.utilizadores, { email: emailLimpo, password: "", nome: String(r.dados.nome || emailLimpo), telefone: "", role: String(r.dados.papel) as Role, workerId: r.dados.workerId ? String(r.dados.workerId) : undefined }],
          };
        });
        // dados do novo perfil chegam do servidor
        const s = await fetch("/api/sync", { cache: "no-store" });
        const d = await s.json().catch(() => null);
        if (s.ok && d) setEstado((e) => ({ ...e, ...d, conteudo: normalizarConteudo(d.conteudo ?? e.conteudo) }));
        return { ok: true, role: String(r.dados.papel) as Role };
      },
      logout: async () => {
        await post("/api/conta/sair", {});
        atualizar((e) => ({ ...e, sessaoEmail: null }));
      },
      registar: async (dados) => {
        const email = dados.email.trim().toLowerCase();
        if (!email.includes("@")) return { ok: false, erro: "Indique um email válido." };
        if (dados.password.length < 8) return { ok: false, erro: "A palavra-passe deve ter pelo menos 8 caracteres." };
        if (estado.utilizadores.some((u) => u.email === email)) return { ok: false, erro: "Já existe uma conta com este email." };
        const r = await post("/api/conta/registar", { nome: dados.nome, email, telefone: dados.telefone, password: dados.password });
        if (!r.ok) return { ok: false, erro: String(r.dados.erro ?? "Não foi possível criar a conta.") };
        atualizar((e) => ({
          ...notificar(e, `Nova conta de cliente: ${dados.nome}`),
          utilizadores: [...e.utilizadores, { email, password: "", nome: dados.nome, telefone: dados.telefone, role: "cliente" as Role }],
          sessaoEmail: email,
        }));
        return { ok: true as const };
      },
      atualizarPerfil: async (nome, telefone, extra) => {
        const r = await post("/api/conta/perfil", { nome, telefone, ...(extra ?? {}) });
        if (!r.ok) { atualizar((e) => notificar(e, String(r.dados.erro ?? "Não foi possível guardar o perfil."))); return false; }
        atualizar((e) => ({
          ...e,
          utilizadores: e.utilizadores.map((u) => (u.email === e.sessaoEmail ? { ...u, nome, telefone } : u)),
          profissionais: e.profissionais.map((p) => (p.email === e.sessaoEmail ? { ...p, nome, telefone, zona: extra?.zona ?? p.zona, apresentacao: extra?.apresentacao ?? p.apresentacao } : p)),
        }));
        return true;
      },
      confirmarReserva: async (dados, promoCodigo, pagamentoRef) => {
        if (!sessao || sessao.role !== "cliente") return { ok: false, erro: "Inicie sessão como cliente para fazer um pedido." };
        const existente = pagamentoRef ? estado.reservas.find((r) => r.stripeSessionId === pagamentoRef) : undefined;
        if (existente) return { ok: true, id: existente.id };
        if (pagamentoRef && pagamentoRef.startsWith("cs_")) {
          const r1 = await post("/api/reservas/pagamento", { session_id: pagamentoRef });
          if (!r1.ok) return { ok: false, erro: String(r1.dados.erro ?? "O pagamento não pôde ser confirmado no servidor.") };
          const ref = String(r1.dados.ref);
          atualizar((e) => notificar({ ...e, reservas: e.reservas.map((x) => (x.id === ref ? { ...x, estado: "por_atribuir" as const, pagamentoEstado: "pago" } : x)) }, `Pagamento da reserva ${ref} confirmado`));
          return { ok: true, id: ref };
        }
        const r2 = await post("/api/reservas", { servico: dados.servico, opcoes: dados.opcoes, data: dados.data, hora: dados.hora, morada: dados.morada, tipoImovel: dados.tipoImovel, area: dados.area, instrucoes: dados.instrucoes, promo: promoCodigo });
        if (!r2.ok) return { ok: false, erro: String(r2.dados.erro ?? "Não foi possível registar o pedido.") };
        const ref = String(r2.dados.ref);
        const servico = estado.servicos.find((s) => s.slug === dados.servico);
        atualizar((e) => {
          if (e.reservas.some((x) => x.id === ref)) return e;
          const calc = servico ? calcularPreco(servico, dados.opcoes, dados.area, 0) : null;
          const comissaoCents = Math.round(((calc?.total ?? 0) * e.comissaoPercent) / 100);
          const reserva: Reserva = {
            ...(dados as unknown as Reserva),
            id: ref,
            clienteEmail: sessao.email,
            precoCent: calc?.total ?? 0,
            comissaoCent: comissaoCents,
            profissionalId: null,
            estado: "pendente_pagamento",
            avaliacao: null,
            historico: [{ de: null, para: "pendente_pagamento", quando: agora(), quem: sessao.email }],
            criadaEm: agora(),
            recusadasPor: [],
            stripeSessionId: null,
            pagamentoEstado: "pendente",
          };
          return notificar({ ...e, reservas: [reserva, ...e.reservas] }, `Nova reserva ${ref} (${servico?.nome ?? ""})`);
        });
        return { ok: true, id: ref };
      },
      mudarEstado: async (id, para, quem) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !pode(r.estado, para)) return false;
        const resp = await post("/api/reservas/acao", { acao: "estado", ref: id, para });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Transição recusada pelo servidor."))); return false; }
        atualizar((e) => notificar({ ...e, reservas: e.reservas.map((x) => (x.id === id ? { ...x, estado: para, historico: [...x.historico, { de: x.estado, para, quando: agora(), quem }] } : x)) }, `Reserva ${id}: ${ESTADO_LABEL[para]}`));
        return true;
      },
      cancelarReserva: async (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !pode(r.estado, "cancelado")) return false;
        const resp = await post("/api/reservas/acao", { acao: "cancelar", ref: id });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Cancelamento recusado."))); return false; }
        atualizar((e) => notificar({
          ...e,
          reservas: e.reservas.map((x) => (x.id === id ? { ...x, estado: "cancelado", historico: [...x.historico, { de: x.estado, para: "cancelado", quando: agora(), quem: sessao?.email ?? "sistema" }] } : x)),
          pagamentos: e.pagamentos.map((p) => (p.reservaId === id && p.estado === "pago" ? { ...p, estado: "reembolsado" } : p)),
        }, `Reserva ${id} cancelada`));
        return true;
      },
      avaliar: async (id, nota, comentario) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "concluido" || r.avaliacao) return false;
        const resp = await post("/api/reservas/acao", { acao: "avaliar", ref: id, nota, comentario });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Avaliação recusada."))); return false; }
        const valor = Math.min(5, Math.max(1, Math.round(nota)));
        atualizar((e) => {
          const reservas = e.reservas.map((x) => (x.id === id ? { ...x, avaliacao: { nota: valor, comentario } } : x));
          const pid = r.profissionalId;
          const notas = reservas.filter((x) => x.profissionalId === pid && x.avaliacao).map((x) => x.avaliacao!.nota);
          const media = notas.length ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10 : 0;
          return { ...notificar(e, `Nova avaliação na reserva ${id}`), reservas, profissionais: e.profissionais.map((p) => (p.id === pid ? { ...p, avaliacao: media } : p)) };
        });
        return true;
      },
      toggleFavorito: async (slug) => {
        atualizar((e) => ({ ...e, favoritos: e.favoritos.includes(slug) ? e.favoritos.filter((s) => s !== slug) : [...e.favoritos, slug] }));
        await post("/api/favoritos", { slug });
      },
      aceitarReserva: async (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "por_atribuir" || !sessao?.workerId) return false;
        const resp = await post("/api/reservas/acao", { acao: "aceitar", ref: id });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Não foi possível aceitar."))); return false; }
        atualizar((e) => notificar({
          ...e,
          reservas: e.reservas.map((x) => (x.id === id ? { ...x, profissionalId: sessao.workerId!, estado: "aceite", historico: [...x.historico, { de: "por_atribuir", para: "aceite", quando: agora(), quem: sessao.email }] } : x)),
        }, `Reserva ${id} aceite pela profissional`));
        return true;
      },
      recusarReserva: async (id) => {
        await post("/api/reservas/acao", { acao: "recusar", ref: id });
        const wid = sessao?.workerId ?? "";
        atualizar((e) => ({ ...e, reservas: e.reservas.map((x) => (x.id === id ? { ...x, recusadasPor: [...x.recusadasPor, wid] } : x)) }));
      },
      libertarReserva: async (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "aceite" || !sessao?.workerId || r.profissionalId !== sessao.workerId) return false;
        const resp = await post("/api/reservas/acao", { acao: "libertar", ref: id });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Não foi possível libertar."))); return false; }
        atualizar((e) => notificar({
          ...e,
          reservas: e.reservas.map((x) => (x.id === id ? { ...x, profissionalId: null, estado: "por_atribuir", recusadasPor: [...x.recusadasPor, sessao.workerId!], historico: [...x.historico, { de: "aceite", para: "por_atribuir", quando: agora(), quem: sessao.email }] } : x)),
        }, `Reserva ${id} libertada pela profissional`));
        return true;
      },
      atribuirProfissional: async (id, profissionalId) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !["por_atribuir", "aceite", "confirmado"].includes(r.estado)) return false;
        const resp = await post("/api/reservas/acao", { acao: "atribuir", ref: id, profissionalId });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Atribuição recusada."))); return false; }
        atualizar((e) => notificar({
          ...e,
          reservas: e.reservas.map((x) => (x.id === id ? { ...x, profissionalId, estado: x.estado === "por_atribuir" ? "aceite" : x.estado, historico: [...x.historico, { de: x.estado, para: x.estado === "por_atribuir" ? "aceite" : x.estado, quando: agora(), quem: "administração" }] } : x)),
        }, `Reserva ${id} atribuída`));
        return true;
      },
      reembolsar: async (pagamentoId) => {
        const resp = await post("/api/pagamentos/reembolsar", { id: pagamentoId });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Reembolso recusado."))); return; }
        atualizar((e) => ({ ...e, pagamentos: e.pagamentos.map((p) => (p.id === pagamentoId && p.estado === "pago" ? { ...p, estado: "reembolsado" } : p)) }));
      },
      alterarProfissional: async (id, novoEstado) => {
        const resp = await post("/api/profissionais/estado", { id, estado: novoEstado });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Mudança recusada."))); return; }
        atualizar((e) => notificar({ ...e, profissionais: e.profissionais.map((p) => (p.id === id ? { ...p, estado: novoEstado } : p)) }, `Profissional ${id}: ${PROF_ESTADO_LABEL[novoEstado]}`));
      },
      guardarServico: async (slug, dados) => {
        const resp = await post("/api/servicos", { acao: "guardar", slug, ...dados, precoCents: dados.precoBase !== undefined ? Math.round(dados.precoBase) : undefined });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Não foi possível guardar."))); return false; }
        atualizar((e) => ({ ...e, servicos: e.servicos.map((s) => (s.slug === slug ? { ...s, ...dados } : s)) }));
        return true;
      },
      adicionarServico: async (nome, precoEuros, duracaoH, categoria) => {
        const resp = await post("/api/servicos", { acao: "criar", nome, precoCents: Math.round(precoEuros * 100), duracaoH, categoria });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Não foi possível criar o serviço."))); return; }
        const slug = String(resp.dados.slug ?? "");
        atualizar((e) => ({ ...e, servicos: [...e.servicos, { slug, nome, sub: "", categoria, precoBase: Math.round(precoEuros * 100), duracaoH, opcoes: [], ativo: true }] }));
      },
      criarPromo: async (codigo, percent, validade) => {
        const c = codigo.trim().toUpperCase();
        if (!c) return { ok: false, erro: "Indique um código." };
        if (percent < 1 || percent > 90) return { ok: false, erro: "A percentagem deve estar entre 1 e 90." };
        if (estado.promos.some((p) => p.codigo === c)) return { ok: false, erro: "Este código já existe." };
        const resp = await post("/api/promos", { acao: "criar", codigo: c, percent, validade });
        if (!resp.ok) return { ok: false, erro: String(resp.dados.erro ?? "Não foi possível criar o código.") };
        atualizar((e) => ({ ...e, promos: [...e.promos, { codigo: c, percent, validade, ativo: true }] }));
        return { ok: true as const };
      },
      alternarPromo: async (codigo) => {
        await post("/api/promos", { acao: "alternar", codigo });
        atualizar((e) => ({ ...e, promos: e.promos.map((p) => (p.codigo === codigo ? { ...p, ativo: !p.ativo } : p)) }));
      },
      removerPromo: async (codigo) => {
        await post("/api/promos", { acao: "remover", codigo });
        atualizar((e) => ({ ...e, promos: e.promos.filter((p) => p.codigo !== codigo) }));
      },
      definirComissao: async (percent) => {
        await post("/api/definicoes", { comissao: percent });
        atualizar((e) => notificar({ ...e, comissaoPercent: Math.min(50, Math.max(0, percent)) }, `Comissão da plataforma: ${percent}%`));
      },
      enviarMensagem: async (texto, paraPapel) => {
        if (!sessao || !texto.trim()) return;
        const resp = await post("/api/mensagens", { texto, para: paraPapel });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "A mensagem não partiu."))); return; }
        await refrescarMensagens(setEstado);
      },
      comentarGaleria: async (itemId, texto) => {
        if (!sessao || !texto.trim()) return false;
        const resp = await post("/api/galeria", { acao: "comentar", itemId, texto });
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "O comentário não ficou guardado."))); return false; }
        const id = String(resp.dados.id ?? "");
        atualizar((e) => ({
          ...e,
          galeria: e.galeria.map((g) => (g.id === itemId ? { ...g, comentarios: [...g.comentarios, { id, autor: sessao.nome, texto: texto.trim().slice(0, 500), quando: agora() }] } : g)),
        }));
        return true;
      },
      removerComentario: async (itemId, comentarioId) => {
        await post("/api/galeria", { acao: "apagar", itemId, comentarioId });
        atualizar((e) => ({ ...e, galeria: e.galeria.map((g) => (g.id === itemId ? { ...g, comentarios: g.comentarios.filter((c) => c.id !== comentarioId) } : g)) }));
      },
      guardarMorada: async (dados) => {
        const resp = await post("/api/moradas", dados);
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "A morada não ficou guardada."))); return false; }
        const id = String(resp.dados.id ?? "");
        atualizar((e) => ({ ...e, moradas: [{ id, titulo: dados.titulo, morada: dados.morada, tipoImovel: dados.tipoImovel ?? "", area: dados.area ?? null, instrucoes: dados.instrucoes ?? "" }, ...e.moradas] }));
        return true;
      },
      apagarMorada: async (id) => {
        const res = await fetch("/api/moradas", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
        const d = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (!res.ok) { atualizar((e) => notificar(e, String(d.erro ?? "Não foi possível remover a morada."))); return; }
        atualizar((e) => ({ ...e, moradas: e.moradas.filter((m) => m.id !== id) }));
      },
      marcarNotificacoesLidas: async () => {
        const resp = await fetch("/api/notificacoes", { method: "POST" });
        const d = await resp.json().catch(() => null);
        if (resp.ok && d) atualizar((e) => ({ ...e, notificacoes: d.notificacoes ?? e.notificacoes, notificacoesNovas: 0 }));
      },
      guardarConteudo: async (conteudo) => {
        const resp = await post("/api/conteudo", conteudo as unknown as Record<string, unknown>);
        if (!resp.ok) { atualizar((e) => notificar(e, String(resp.dados.erro ?? "Não foi possível guardar o conteúdo."))); return false; }
        atualizar((e) => ({ ...e, conteudo: normalizarConteudo(resp.dados.conteudo), notificacoes: [{ id: "local" + agora(), texto: "Conteúdo do sítio guardado", lida: false, quando: agora() }, ...e.notificacoes] }));
        return true;
      },
      candidatarProfissional: async (dados) => {
        const email = dados.email.trim().toLowerCase();
        if (!email.includes("@")) return { ok: false, erro: "Indique um email válido." };
        if (dados.password.length < 8) return { ok: false, erro: "A palavra-passe deve ter pelo menos 8 caracteres." };
        if (dados.apresentacao.trim().length < 20) return { ok: false, erro: "Escreva uma breve apresentação (20+ caracteres)." };
        const r = await post("/api/profissionais/candidatar", { ...dados, email });
        if (!r.ok) return { ok: false, erro: String(r.dados.erro ?? "Não foi possível candidatar-se.") };
        atualizar((e) => ({
          ...notificar(e, `Nova candidatura de profissional: ${dados.nome}`),
          profissionais: [...e.profissionais, { id: String(r.dados.workerId ?? ""), nome: dados.nome, email, telefone: dados.telefone, zona: dados.zona, apresentacao: dados.apresentacao, estado: "em_analise" as EstadoProfissional, avaliacao: 0 }],
        }));
        const s = await fetch("/api/sync", { cache: "no-store" });
        const d = await s.json().catch(() => null);
        if (s.ok && d) setEstado((e) => ({ ...e, ...d, conteudo: normalizarConteudo(d.conteudo ?? e.conteudo) }));
        return { ok: true as const };
      },
      notificar: (texto) => atualizar((e) => notificar(e, texto)),
    };
  }, [estado, sessao, atualizar, pronto]);

  return <Contexto.Provider value={acoes}>{children}</Contexto.Provider>;
}

// mensagens chegam do servidor (sem recarregar a página)
async function refrescarMensagens(set: (fn: (e: Estado_) => Estado_) => void) {
  try {
    const res = await fetch("/api/sync", { cache: "no-store" });
    const d = await res.json();
    if (res.ok) set((e) => ({ ...e, mensagens: d.mensagens ?? e.mensagens }));
  } catch { /* silencioso */ }
}

export function useStore() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useStore tem de estar dentro de StoreProvider");
  return c;
}

// Conteúdo do sítio público, com os padrões do ficheiro como fallback enquanto
// o servidor (ou a administração) não tiver definido outro.
export function useConteudo(): ConteudoSite {
  const { estado } = useStore();
  return estado.conteudo ?? CONTEUDO_PADRAO;
}

export function formatarEuros(cent: number) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(cent / 100);
}
export function formatarData(iso: string) {
  const [a, m, d] = String(iso || "").split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}
