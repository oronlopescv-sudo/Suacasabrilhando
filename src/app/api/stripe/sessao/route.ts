import { connection } from 'next/server';
import { NextResponse } from "next/server";
import { stripeServidor } from "@/lib/stripe-servidor";


// Confirma no servidor se a sessão Stripe foi paga e devolve os dados do pedido.
export async function GET(req: Request) {
  await connection();
  const stripe = stripeServidor();
  if (!stripe) return NextResponse.json({ erro: "Pagamento online não configurado." }, { status: 503 });

  const id = new URL(req.url).searchParams.get("session_id") ?? "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return NextResponse.json({ erro: "Sessão inválida." }, { status: 400 });

  try {
    const sessao = await stripe.checkout.sessions.retrieve(id);
    if (sessao.payment_status !== "paid") return NextResponse.json({ paga: false });
    return NextResponse.json({ paga: true, id: sessao.id, metadata: sessao.metadata ?? {} });
  } catch {
    return NextResponse.json({ erro: "Não foi possível confirmar o pagamento." }, { status: 502 });
  }
}
