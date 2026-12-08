export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { enviarMensagem } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const texto = String(corpo.texto ?? "").trim();
  const para = String(corpo.para ?? "admin");
  if (!texto) return NextResponse.json({ erro: "Escreve a mensagem." }, { status: 400 });
  const ok = await enviarMensagem(texto, sess.papel, para);
  if (!ok) return NextResponse.json({ erro: "Base de dados não ligada — a mensagem não partiu." }, { status: 503 });
  return NextResponse.json({ ok: true });
}
