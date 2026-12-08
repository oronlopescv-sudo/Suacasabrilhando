import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { calcularPreco } from "@/lib/catalogo";
import { criarReserva, promos, servicos as servicosDb, db, notificarAdministracao } from "@/lib/db";

const HORAS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;
const NOMES_ATE = /^[A-Za-z0-9 .,ÁÂÃÀÇÉÊÍÓÔÕÚáâãàçéêíóôõú-]{0,300}$/;

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return erro("Inicie sessão para fazer o pedido.", 401);
  if (!db()) return erro("Base de dados não ligada — o pedido não pode ficar registado agora.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }

  const linha = (await servicosDb()).find((x) => x.slug === corpo.servico && x.ativo);
  if (!linha) return erro("Serviço indisponível.");
  const servico = { slug: linha.slug, nome: linha.nome, sub: linha.sub, categoria: linha.categoria, precoBase: linha.preco_cents, duracaoH: linha.duracao_h, opcoes: linha.opcoes, ativo: linha.ativo };
  const data = String(corpo.data ?? "");
  if (!DATA_RE.test(data) || data < new Date().toISOString().slice(0, 10)) return erro("Data inválida.");
  const hora = String(corpo.hora ?? "");
  if (!HORAS.includes(hora)) return erro("Horário indisponível.");
  const morada = String(corpo.morada ?? "").trim();
  if (!morada || !NOMES_ATE.test(morada)) return erro("Indica a morada do serviço.");
  const tipoImovel = String(corpo.tipoImovel ?? "apartamento");
  const area = Number(corpo.area ?? 0);
  const instrucoes = String(corpo.instrucoes ?? "").trim().slice(0, 600);

  const opcoesIds = Array.isArray(corpo.opcoes) ? corpo.opcoes.map(String).filter((x) => servico.opcoes.some((o) => o.id === x)) : [];
  const codigoPromo = String(corpo.promo ?? "").trim().toUpperCase();
  const hoje = new Date().toISOString().slice(0, 10);
  let desconto = 0;
  if (codigoPromo) {
    const lista = await promos();
    const promo = lista.find((p) => p.codigo === codigoPromo && p.ativo && p.validade >= hoje);
    if (!promo) return erro("Código promocional inválido ou expirado.");
    desconto = promo.percent;
  }
  const calc = calcularPreco(servico, opcoesIds, area, desconto);
  const ref = "SCB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const r = await criarReserva({
    ref,
    clienteEmail: sess.email,
    clienteNome: sess.nome,
    servicoSlug: servico.slug,
    servicoNome: servico.nome,
    data, hora, morada, tipoImovel, area: isFinite(area) && area > 0 ? Math.round(area) : null,
    instrucoes: instrucoes || null,
    opcoesIds,
    precoCents: calc.total,
    estado: "pendente_pagamento",
    stripeSessionId: null,
  });
  // A administração fica a saber que há um pedido novo (pagamento ainda pendente
  // a esta altura quando vem por checkout; a página de retorno é quem muda o estado).
  await notificarAdministracao(sess.email, `Nova reserva ${r.ref} — ${servico.nome} em ${data} às ${hora}`);
  return NextResponse.json({ ok: true, ref: r.ref, ligado: r.ligado, preco: calc.total });
}
