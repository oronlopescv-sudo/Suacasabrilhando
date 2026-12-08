export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { comentarGaleria, apagarComentario, db } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const acao = String(corpo.acao ?? "");
  const itemId = String(corpo.itemId ?? "");
  if (acao === "comentar") {
    const texto = String(corpo.texto ?? "").trim();
    if (!texto || !itemId) return NextResponse.json({ erro: "Escreve o comentário." }, { status: 400 });
    const ok = await comentarGaleria(itemId, sess.nome, texto);
    if (!ok) return NextResponse.json({ erro: "Base de dados não ligada — o comentário não guardou." }, { status: 503 });
    return NextResponse.json({ ok: true, id: "C-" + Math.random().toString(36).slice(2, 8).toUpperCase() });
  }
  if (acao === "apagar") {
    const comentarioId = String(corpo.comentarioId ?? "");
    const ok = await apagarComentario(itemId, comentarioId);
    if (!ok) return NextResponse.json({ erro: "Comentário não encontrado ou base desligada." }, { status: 404 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ erro: "Ação desconhecida." }, { status: 400 });
}
