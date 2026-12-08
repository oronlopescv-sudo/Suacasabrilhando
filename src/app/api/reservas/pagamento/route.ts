export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { fecharPagamento, db } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

// Confirmação de pagamento: verifica no Stripe com a chave do servidor e só
// depois passa a reserva para «por atribuir». A página de retorno nunca decide sozinha.
export async function POST(req: Request) {
  if (!db()) return erro("Base de dados não ligada — pagamento não pode ser registado.", 503);
  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }
  const sessionId = String(corpo.session_id ?? "");
  if (!sessionId.startsWith("cs_")) return erro("Referência de pagamento inválida.");

  const { stripeServidor } = await import("@/lib/stripe-servidor");
  const stripe = stripeServidor();
  if (!stripe) return erro("Pagamento online não está configurado no servidor.", 503);

  const sessao = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null);
  if (!sessao || sessao.payment_status !== "paid") return erro("Ainda não recebemos a confirmação deste pagamento.", 409);
  const ref = await fecharPagamento(sessionId);
  if (!ref) return erro("Não há reserva pendente ligada a este pagamento.", 404);
  return NextResponse.json({ ok: true, ref });
}
