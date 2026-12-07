"use client";

// Estado da aplicação no navegador (demonstração).
// Substituir por API + base de dados (Prisma/PostgreSQL) na fase seguinte.
// Todas as regras de negócio (preço, transições de estado, permissões) estão aqui
// e devem ser repetidas no servidor quando existir backend.

import { calcularPreco, GALERIA_INICIAL, SERVICOS_INICIAIS, PROMOS_INICIAIS } from "@/lib/catalogo";
export { calcularPreco } from "@/lib/catalogo";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Role = "cliente" | "profissional" | "admin";

export type Estado =
  | "pendente_pagamento"
  | "por_atribuir"
  | "aceite"
  | "confirmado"
  | "em_execucao"
  | "concluido"
  | "cancelado"
  | "recusado"
  | "em_disputa";

export type EstadoProfissional = "em_analise" | "aprovada" | "suspensa" | "recusada";

export type Opcao = { id: string; nome: string; preco: number };

export type Servico = {
  slug: string;
  nome: string;
  sub: string;
  categoria: string;
  precoBase: number; // em cêntimos
  duracaoH: number;
  opcoes: Opcao[];
  ativo: boolean;
};

export type Profissional = {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  zona: string;
  estado: EstadoProfissional;
  avaliacao: number;
};

export type Historico = { de: Estado | null; para: Estado; quando: string; quem: string };

export type Reserva = {
  id: string;
  clienteEmail: string;
  servico: string;
  opcoes: string[];
  data: string; // YYYY-MM-DD
  hora: string; // HH:MM
  morada: string;
  tipoImovel: string;
  area: number;
  instrucoes: string;
  precoCent: number;
  comissaoCent: number;
  profissionalId: string | null;
  estado: Estado;
  avaliacao: { nota: number; comentario: string } | null;
  historico: Historico[];
  criadaEm: string;
  recusadasPor: string[];
  stripeSessionId?: string;
};

export type Pagamento = {
  id: string;
  reservaId: string;
  bruto: number;
  taxas: number;
  comissao: number;
  liquido: number;
  estado: "pago" | "reembolsado";
  data: string;
  metodo?: "stripe" | "teste";
};

export type Promo = { codigo: string; percent: number; validade: string; ativo: boolean };

export type Utilizador = { email: string; password: string; nome: string; telefone: string; role: Role; workerId?: string };

export type Comentario = { id: string; autor: string; texto: string; quando: string };

export type ItemGaleria = { id: string; titulo: string; legenda: string; imagem: string; comentarios: Comentario[] };

export type Mensagem = { id: string; de: Role; para: Role; texto: string; quando: string };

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
  notificacoes: string[];
  galeria: ItemGaleria[];
};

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

export const HORAS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

const SEED: Estado_ = {
  utilizadores: [
    { email: "cliente@demo.local", password: "cliente123", nome: "Orson Lopes", telefone: "+351 900 000 001", role: "cliente" },
    { email: "profissional@demo.local", password: "prof123", nome: "Maria Santos", telefone: "+351 900 000 002", role: "profissional", workerId: "p1" },
    { email: "admin@demo.local", password: "admin123", nome: "Administração", telefone: "+351 900 000 003", role: "admin" },
  ],
  sessaoEmail: null,
  servicos: SERVICOS_INICIAIS,
  profissionais: [
    { id: "p1", nome: "Maria Santos", email: "profissional@demo.local", telefone: "+351 900 000 002", zona: "Praia", estado: "aprovada", avaliacao: 4.8 },
    { id: "p2", nome: "Ana Pereira", email: "ana@demo.local", telefone: "+351 900 000 004", zona: "Mindelo", estado: "em_analise", avaliacao: 0 },
    { id: "p3", nome: "Carlos Mendes", email: "carlos@demo.local", telefone: "+351 900 000 005", zona: "Praia", estado: "aprovada", avaliacao: 4.5 },
  ],
  reservas: [
    {
      id: "SCB-DEMO-1",
      clienteEmail: "cliente@demo.local",
      servico: "limpeza-domestica",
      opcoes: [],
      data: "2027-01-15",
      hora: "10:00",
      morada: "Rua de Exemplo 12, Praia",
      tipoImovel: "Apartamento",
      area: 50,
      instrucoes: "Campainha do 2.º esquerdo",
      precoCent: 4500,
      comissaoCent: 675,
      profissionalId: null,
      estado: "por_atribuir",
      avaliacao: null,
      historico: [{ de: null, para: "por_atribuir", quando: "2026-12-01T09:00:00.000Z", quem: "cliente@demo.local" }],
      criadaEm: "2026-12-01T09:00:00.000Z",
      recusadasPor: [],
    },
  ],
  pagamentos: [],
  galeria: GALERIA_INICIAL,
  promos: PROMOS_INICIAIS,
  favoritos: [],
  comissaoPercent: 15,
  mensagens: [],
  notificacoes: [],
};

const CHAVE = "scb-estado-v1";

function agora() {
  return new Date().toISOString();
}

function novoId(prefixo: string) {
  return `${prefixo}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

// Ocupação: uma reserva ativa bloqueia o mesmo dia e hora.
const ESTADOS_ATIVOS: Estado[] = ["pendente_pagamento", "por_atribuir", "aceite", "confirmado", "em_execucao"];

export function horaOcupada(estado: Estado_, data: string, hora: string) {
  return estado.reservas.some((r) => r.data === data && r.hora === hora && ESTADOS_ATIVOS.includes(r.estado));
}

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

type Acoes = {
  pronto: boolean;
  estado: Estado_;
  sessao: Utilizador | null;
  login: (email: string, password: string) => { ok: true; role: Role } | { ok: false; erro: string };
  logout: () => void;
  registar: (dados: { nome: string; email: string; telefone: string; password: string }) => { ok: true } | { ok: false; erro: string };
  atualizarPerfil: (nome: string, telefone: string) => void;
  confirmarReserva: (dados: Omit<Reserva, "id" | "clienteEmail" | "precoCent" | "comissaoCent" | "profissionalId" | "estado" | "avaliacao" | "historico" | "criadaEm" | "recusadasPor" | "stripeSessionId">, promoCodigo: string, pagamentoRef?: string) => { ok: true; id: string } | { ok: false; erro: string };
  mudarEstado: (id: string, para: Estado, quem: string) => boolean;
  cancelarReserva: (id: string) => boolean;
  avaliar: (id: string, nota: number, comentario: string) => boolean;
  toggleFavorito: (slug: string) => void;
  aceitarReserva: (id: string) => boolean;
  recusarReserva: (id: string) => void;
  libertarReserva: (id: string) => boolean;
  atribuirProfissional: (id: string, profissionalId: string) => boolean;
  reembolsar: (pagamentoId: string) => void;
  alterarProfissional: (id: string, estado: EstadoProfissional) => void;
  guardarServico: (slug: string, dados: Partial<Pick<Servico, "precoBase" | "duracaoH" | "ativo" | "nome">>) => void;
  adicionarServico: (nome: string, precoEuros: number, duracaoH: number, categoria: string) => void;
  criarPromo: (codigo: string, percent: number, validade: string) => { ok: true } | { ok: false; erro: string };
  alternarPromo: (codigo: string) => void;
  removerPromo: (codigo: string) => void;
  definirComissao: (percent: number) => void;
  enviarMensagem: (texto: string, para: Role) => void;
  reiniciarDemo: () => void;
  notificar: (texto: string) => void;
  comentarGaleria: (itemId: string, texto: string) => boolean;
  removerComentario: (itemId: string, comentarioId: string) => void;
};

const Contexto = createContext<Acoes | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado_>(SEED);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CHAVE);
      if (guardado) setEstado({ ...SEED, ...JSON.parse(guardado) });
    } catch {
      /* dados corrompidos: usa a demonstração */
    }
    setPronto(true);
  }, []);

  useEffect(() => {
    if (!pronto) return;
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {
      /* armazenamento cheio ou indisponível */
    }
  }, [estado, pronto]);

  const atualizar = useCallback((fn: (e: Estado_) => Estado_) => setEstado((e) => fn(e)), []);

  const sessao = useMemo(() => estado.utilizadores.find((u) => u.email === estado.sessaoEmail) ?? null, [estado]);

  const acoes: Acoes = useMemo(() => {
    const notificar = (e: Estado_, texto: string) => ({ ...e, notificacoes: [`${new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })} · ${texto}`, ...e.notificacoes].slice(0, 20) });

    return {
      pronto,
      estado,
      sessao,
      login: (email, password) => {
        const u = estado.utilizadores.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
        if (!u || u.password !== password) return { ok: false, erro: "Email ou palavra-passe incorretos." };
        atualizar((e) => ({ ...e, sessaoEmail: u.email }));
        return { ok: true, role: u.role };
      },
      logout: () => atualizar((e) => ({ ...e, sessaoEmail: null })),
      registar: (dados) => {
        const email = dados.email.trim().toLowerCase();
        if (!email.includes("@")) return { ok: false, erro: "Indique um email válido." };
        if (dados.password.length < 8) return { ok: false, erro: "A palavra-passe deve ter pelo menos 8 caracteres." };
        if (estado.utilizadores.some((u) => u.email === email)) return { ok: false, erro: "Já existe uma conta com este email." };
        atualizar((e) => ({
          ...notificar(e, `Nova conta de cliente: ${dados.nome}`),
          utilizadores: [...e.utilizadores, { email, password: dados.password, nome: dados.nome, telefone: dados.telefone, role: "cliente" }],
          sessaoEmail: email,
        }));
        return { ok: true };
      },
      atualizarPerfil: (nome, telefone) =>
        atualizar((e) => ({
          ...e,
          utilizadores: e.utilizadores.map((u) => (u.email === e.sessaoEmail ? { ...u, nome, telefone } : u)),
          profissionais: e.profissionais.map((p) => (p.email === e.sessaoEmail ? { ...p, nome, telefone } : p)),
        })),
      confirmarReserva: (dados, promoCodigo, pagamentoRef) => {
        if (!sessao || sessao.role !== "cliente") return { ok: false, erro: "Inicie sessão como cliente para fazer um pedido." };
        // Evita duplicar a reserva se a página de confirmação for recarregada.
        const existente = pagamentoRef ? estado.reservas.find((r) => r.stripeSessionId === pagamentoRef) : undefined;
        if (existente) return { ok: true, id: existente.id };
        const servico = estado.servicos.find((s) => s.slug === dados.servico && s.ativo);
        if (!servico) return { ok: false, erro: "Serviço indisponível." };
        if (horaOcupada(estado, dados.data, dados.hora)) return { ok: false, erro: "Este horário já não está disponível. Escolha outro." };
        const promo = promoCodigo ? estado.promos.find((p) => p.ativo && p.codigo === promoCodigo.toUpperCase()) : undefined;
        if (promoCodigo && !promo) return { ok: false, erro: "Código promocional inválido." };
        const calc = calcularPreco(servico, dados.opcoes, dados.area, promo?.percent ?? 0);
        const id = novoId("SCB-");
        const comissao = Math.round((calc.total * estado.comissaoPercent) / 100);
        const taxas = Math.round(calc.total * 0.015 + 25); // taxa simulada de pagamento
        const reserva: Reserva = {
          ...dados,
          id,
          stripeSessionId: pagamentoRef,
          clienteEmail: sessao.email,
          precoCent: calc.total,
          comissaoCent: comissao,
          profissionalId: null,
          estado: "por_atribuir",
          avaliacao: null,
          criadaEm: agora(),
          recusadasPor: [],
          historico: [
            { de: null, para: "pendente_pagamento", quando: agora(), quem: sessao.email },
            { de: "pendente_pagamento", para: "por_atribuir", quando: agora(), quem: "pagamento (teste)" },
          ],
        };
        const pagamento: Pagamento = {
          id: novoId("PAG-"),
          reservaId: id,
          bruto: calc.total,
          taxas,
          comissao,
          liquido: calc.total - comissao - taxas,
          estado: "pago",
          data: agora(),
          metodo: pagamentoRef ? "stripe" : "teste",
        };
        atualizar((e) => notificar({ ...e, reservas: [reserva, ...e.reservas], pagamentos: [pagamento, ...e.pagamentos] }, `Nova reserva ${id} (${servico.nome})`));
        return { ok: true, id };
      },
      mudarEstado: (id, para, quem) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !pode(r.estado, para)) return false;
        atualizar((e) =>
          notificar(
            {
              ...e,
              reservas: e.reservas.map((x) =>
                x.id === id ? { ...x, estado: para, historico: [...x.historico, { de: x.estado, para, quando: agora(), quem }] } : x,
              ),
            },
            `Reserva ${id}: ${ESTADO_LABEL[para]}`,
          ),
        );
        return true;
      },
      cancelarReserva: (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !pode(r.estado, "cancelado")) return false;
        const pag = estado.pagamentos.find((p) => p.reservaId === id && p.estado === "pago");
        atualizar((e) =>
          notificar(
            {
              ...e,
              reservas: e.reservas.map((x) =>
                x.id === id ? { ...x, estado: "cancelado", historico: [...x.historico, { de: x.estado, para: "cancelado", quando: agora(), quem: sessao?.email ?? "sistema" }] } : x,
              ),
              pagamentos: pag ? e.pagamentos.map((p) => (p.id === pag.id ? { ...p, estado: "reembolsado" } : p)) : e.pagamentos,
            },
            `Reserva ${id} cancelada${pag ? " com reembolso" : ""}`,
          ),
        );
        return true;
      },
      avaliar: (id, nota, comentario) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "concluido" || r.avaliacao) return false;
        const valor = Math.min(5, Math.max(1, Math.round(nota)));
        atualizar((e) => {
          const reservas = e.reservas.map((x) => (x.id === id ? { ...x, avaliacao: { nota: valor, comentario } } : x));
          const pid = r.profissionalId;
          const notas = reservas.filter((x) => x.profissionalId === pid && x.avaliacao).map((x) => x.avaliacao!.nota);
          const media = notas.length ? Math.round((notas.reduce((a, b) => a + b, 0) / notas.length) * 10) / 10 : 0;
          return {
            ...notificar(e, `Nova avaliação na reserva ${id}`),
            reservas,
            profissionais: e.profissionais.map((p) => (p.id === pid ? { ...p, avaliacao: media } : p)),
          };
        });
        return true;
      },
      toggleFavorito: (slug) =>
        atualizar((e) => ({ ...e, favoritos: e.favoritos.includes(slug) ? e.favoritos.filter((s) => s !== slug) : [...e.favoritos, slug] })),
      aceitarReserva: (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "por_atribuir" || !sessao?.workerId) return false;
        const workerId = sessao.workerId;
        atualizar((e) =>
          notificar(
            {
              ...e,
              reservas: e.reservas.map((x) =>
                x.id === id
                  ? { ...x, profissionalId: workerId, estado: "aceite", historico: [...x.historico, { de: "por_atribuir", para: "aceite", quando: agora(), quem: sessao.email }] }
                  : x,
              ),
            },
            `Reserva ${id} aceite pela profissional`,
          ),
        );
        return true;
      },
      recusarReserva: (id) =>
        atualizar((e) => ({
          ...e,
          reservas: e.reservas.map((x) => (x.id === id ? { ...x, recusadasPor: [...x.recusadasPor, sessao?.workerId ?? ""] } : x)),
        })),
      libertarReserva: (id) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || r.estado !== "aceite" || !sessao?.workerId || r.profissionalId !== sessao.workerId) return false;
        atualizar((e) =>
          notificar(
            {
              ...e,
              reservas: e.reservas.map((x) =>
                x.id === id
                  ? { ...x, profissionalId: null, estado: "por_atribuir", recusadasPor: [...x.recusadasPor, sessao.workerId!], historico: [...x.historico, { de: "aceite", para: "por_atribuir", quando: agora(), quem: sessao.email }] }
                  : x,
              ),
            },
            `Reserva ${id} libertada pela profissional`,
          ),
        );
        return true;
      },
      atribuirProfissional: (id, profissionalId) => {
        const r = estado.reservas.find((x) => x.id === id);
        if (!r || !["por_atribuir", "aceite", "confirmado"].includes(r.estado)) return false;
        atualizar((e) =>
          notificar(
            {
              ...e,
              reservas: e.reservas.map((x) =>
                x.id === id
                  ? { ...x, profissionalId, estado: x.estado === "por_atribuir" ? "aceite" : x.estado, historico: [...x.historico, { de: x.estado, para: x.estado === "por_atribuir" ? "aceite" : x.estado, quando: agora(), quem: "administração" }] }
                  : x,
              ),
            },
            `Reserva ${id} atribuída`,
          ),
        );
        return true;
      },
      reembolsar: (pagamentoId) =>
        atualizar((e) => ({ ...e, pagamentos: e.pagamentos.map((p) => (p.id === pagamentoId && p.estado === "pago" ? { ...p, estado: "reembolsado" } : p)) })),
      alterarProfissional: (id, novoEstado) =>
        atualizar((e) => notificar({ ...e, profissionais: e.profissionais.map((p) => (p.id === id ? { ...p, estado: novoEstado } : p)) }, `Profissional ${id}: ${PROF_ESTADO_LABEL[novoEstado]}`)),
      guardarServico: (slug, dados) =>
        atualizar((e) => ({ ...e, servicos: e.servicos.map((s) => (s.slug === slug ? { ...s, ...dados } : s)) })),
      adicionarServico: (nome, precoEuros, duracaoH, categoria) => {
        const slug = nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        atualizar((e) => ({
          ...e,
          servicos: [...e.servicos, { slug: slug || novoId("s-").toLowerCase(), nome, sub: "", categoria, precoBase: Math.round(precoEuros * 100), duracaoH, opcoes: [], ativo: true }],
        }));
      },
      criarPromo: (codigo, percent, validade) => {
        const c = codigo.trim().toUpperCase();
        if (!c) return { ok: false, erro: "Indique um código." };
        if (percent < 1 || percent > 90) return { ok: false, erro: "A percentagem deve estar entre 1 e 90." };
        if (estado.promos.some((p) => p.codigo === c)) return { ok: false, erro: "Este código já existe." };
        atualizar((e) => ({ ...e, promos: [...e.promos, { codigo: c, percent, validade, ativo: true }] }));
        return { ok: true };
      },
      alternarPromo: (codigo) =>
        atualizar((e) => ({ ...e, promos: e.promos.map((p) => (p.codigo === codigo ? { ...p, ativo: !p.ativo } : p)) })),
      removerPromo: (codigo) => atualizar((e) => ({ ...e, promos: e.promos.filter((p) => p.codigo !== codigo) })),
      definirComissao: (percent) => atualizar((e) => ({ ...e, comissaoPercent: Math.min(50, Math.max(0, percent)) })),
      enviarMensagem: (texto, para) => {
        if (!sessao || !texto.trim()) return;
        atualizar((e) => ({ ...e, mensagens: [...e.mensagens, { id: novoId("m-"), de: sessao.role, para, texto: texto.trim(), quando: agora() }] }));
      },
      reiniciarDemo: () => {
        window.localStorage.removeItem(CHAVE);
        setEstado(SEED);
      },
      comentarGaleria: (itemId, texto) => {
        if (!sessao || !texto.trim()) return false;
        const autor = sessao.nome;
        atualizar((e) => ({
          ...e,
          galeria: e.galeria.map((g) =>
            g.id === itemId
              ? { ...g, comentarios: [...g.comentarios, { id: novoId("C-"), autor, texto: texto.trim().slice(0, 500), quando: agora() }] }
              : g,
          ),
        }));
        return true;
      },
      removerComentario: (itemId, comentarioId) =>
        atualizar((e) => ({
          ...e,
          galeria: e.galeria.map((g) => (g.id === itemId ? { ...g, comentarios: g.comentarios.filter((c) => c.id !== comentarioId) } : g)),
        })),
      notificar: (texto) => atualizar((e) => notificar(e, texto)),
    };
  }, [estado, sessao, atualizar, pronto]);

  return <Contexto.Provider value={acoes}>{children}</Contexto.Provider>;
}

export function useStore() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useStore tem de estar dentro de StoreProvider");
  return c;
}

export function formatarEuros(cent: number) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(cent / 100);
}

export function formatarData(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}
