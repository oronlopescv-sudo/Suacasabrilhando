import { NextResponse } from "next/server";
import { calcularPreco, PROMOS_INICIAIS, SERVICOS_INICIAIS } from "@/lib/catalogo";
import { stripeServidor } from "@/lib/stripe-servidor";


const HORAS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

function erro(mensagem: string, estado = 400) {
  return NextResponse.json({ erro: mensagem }, { status: estado });
}

export async function POST(req: Request) {
  const stripe = stripeServidor();
  if (!stripe) return erro("Pagamento online ainda não está configurado (STRIPE_SECRET_KEY em falta).", 503);

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return erro("Pedido inválido.");
  }

  // Todos os valores são validados e o preço é recalculado no servidor.
  const servico = SERVICOS_INICIAIS.find((s) => s.slug === corpo.servico && s.ativo);
  if (!servico) return erro("Serviço indisponível.");

  const data = String(corpo.data ?? "");
  if (!DATA_RE.test(data) || data < new Date().toISOString().slice(0, 10)) return erro("Data inválida.");
  const hora = String(corpo.hora ?? "");
  if (!HORAS.includes(hora)) return erro("Hora inválida.");
  const morada = String(corpo.morada ?? "").trim();
  if (morada.length < 5) return erro("Indique a morada completa.");
  const area = Number(corpo.area);
  if (!(area > 0 && area <= 1000)) return erro("Área inválida.");
  const tipoImovel = String(corpo.tipoImovel ?? "").slice(0, 60);
  const instrucoes = String(corpo.instrucoes ?? "").trim().slice(0, 400);

  const idsValidos = servico.opcoes.map((o) => o.id);
  const opcoes = Array.isArray(corpo.opcoes) ? corpo.opcoes.filter((o): o is string => typeof o === "string" && idsValidos.includes(o)) : [];

  const codigo = String(corpo.promo ?? "").trim().toUpperCase();
  const promo = codigo ? PROMOS_INICIAIS.find((p) => p.ativo && p.codigo === codigo) : undefined;
  if (codigo && !promo) return erro("Código promocional inválido.");

  const total = calcularPreco(servico, opcoes, area, promo?.percent ?? 0).total;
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
        promo: promo?.codigo ?? "",
      },
      success_url: `${origem}/conta/pagamento-confirmar?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origem}/conta/novo-pedido?cancelado=1`,
    });
    return NextResponse.json({ url: sessao.url });
  } catch {
    return erro("Não foi possível iniciar o pagamento. Tente novamente.", 502);
  }
}
