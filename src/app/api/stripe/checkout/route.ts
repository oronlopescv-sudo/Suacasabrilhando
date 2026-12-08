export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { calcularPreco } from "@/lib/catalogo";
import { lerSessao } from "@/lib/sessao";
import { servicos as servicosDb, promos as promosDb, criarReserva, db } from "@/lib/db";

const HORAS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

function erro(mensagem: string, estado = 400) {
  return NextResponse.json({ erro: mensagem }, { status: estado });
}

export async function POST(req: Request) {
  const stripe = (await import("@/lib/stripe-servidor")).stripeServidor();
  if (!stripe) return erro("Pagamento online ainda não está configurado (STRIPE_SECRET_KEY em falta).", 503);
  const sess = await lerSessao();
  if (!sess || sess.papel !== "cliente") return erro("Inicie sessão como cliente para pagar.", 401);
  if (!db()) return erro("Base de dados não ligada — o pedido não fica registado.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }

  // Todos os valores são validados e o preço é recalculado no servidor.
  const lista = await servicosDb();
  const linha = lista.find((x) => x.slug === corpo.servico && x.ativo);
  if (!linha) return erro("Serviço indisponível.");
  const servico = { slug: linha.slug, nome: linha.nome, sub: linha.sub, categoria: linha.categoria, precoBase: linha.preco_cents, duracaoH: linha.duracao_h, opcoes: linha.opcoes, ativo: linha.ativo };

  const data = String(corpo.data ?? "");
  if (!DATA_RE.test(data) || data < new Date().toISOString().slice(0, 10)) return erro("Data inválida.");
  const hora = String(corpo.hora ?? "");
  if (!HORAS.includes(hora)) return erro("Horário indisponível.");
  const morada = String(corpo.morada ?? "").trim();
  if (!morada || morada.length > 300) return erro("Indica a morada do serviço.");
  const tipoImovel = String(corpo.tipoImovel ?? "apartamento");
  const area = Number(corpo.area ?? 0);
  const instrucoes = String(corpo.instrucoes ?? "").trim().slice(0, 600);

  const opcoes = Array.isArray(corpo.opcoes) ? corpo.opcoes.map(String).filter((x) => servico.opcoes.some((o) => o.id === x)) : [];
  const codigo = String(corpo.promo ?? "").trim().toUpperCase();
  let desconto = 0;
  if (codigo) {
    const lista2 = await promosDb();
    const promo = lista2.find((p) => p.codigo === codigo && p.ativo && p.validade >= new Date().toISOString().slice(0, 10));
    if (!promo) return erro("Código promocional inválido ou expirado.");
    desconto = promo.percent;
  }
  const total = calcularPreco(servico, opcoes, area, desconto).total;
  if (total < 50) return erro("Valor abaixo do mínimo cobrável.");

  const origem = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

  try {
    const sessao = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "pt",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: total,
            product_data: { name: `${servico.nome} — ${data} ${hora}` },
          },
        },
      ],
      metadata: {
        servico: servico.slug,
        opcoes: opcoes.join(","),
        data,
        hora,
        morada: morada.slice(0, 480),
        tipoImovel,
        area: String(area),
        instrucoes,
        promo: codigo,
      },
      success_url: `${origem}/conta/pagamento-confirmar?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origem}/conta/novo-pedido?cancelado=1`,
    });
    // A reserva nasce AQUI, como pendente_pagamento; só passa a «por atribuir»
    // quando a página de retorno verificação o pagamento no servidor.
    const ref = "SCB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const r = await criarReserva({
      ref,
      clienteEmail: sess.email,
      clienteNome: sess.nome,
      servicoSlug: servico.slug,
      servicoNome: servico.nome,
      data, hora, morada, tipoImovel,
      area: isFinite(area) && area > 0 ? Math.round(area) : null,
      instrucoes: instrucoes || null,
      opcoesIds: opcoes,
      precoCents: total,
      estado: "pendente_pagamento",
      stripeSessionId: sessao.id,
    });
    if (!r.ligado) return erro("Base de dados não ligada — o pedido não fica registado.", 503);
    return NextResponse.json({ url: sessao.url, ref });
  } catch {
    return erro("Não foi possível iniciar o pagamento. Tente novamente.", 502);
  }
}
