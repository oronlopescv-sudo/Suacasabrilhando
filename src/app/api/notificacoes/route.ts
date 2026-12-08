import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { marcarNotificacoesLidas, notificacoesDe } from "@/lib/db";

// Sino dos painéis: marcar como lidas + lista fresca (a lista completa vive em /api/sync).
export async function POST() {
  const sess = await lerSessao();
  if (!sess) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  await marcarNotificacoesLidas(sess.email);
  return NextResponse.json({ ok: true, notificacoes: await notificacoesDe(sess.email) });
}
