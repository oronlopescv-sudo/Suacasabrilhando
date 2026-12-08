export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { alternarFavorito } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  const corpo = await req.json().catch(() => ({}));
  const slug = String((corpo as Record<string, unknown>).slug ?? "");
  if (!slug) return NextResponse.json({ erro: "Serviço inválido." }, { status: 400 });
  await alternarFavorito(sess.email, slug);
  return NextResponse.json({ ok: true });
}
