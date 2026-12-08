export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { definirComissao, db } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return NextResponse.json({ erro: "Só a administração muda definições." }, { status: 403 });
  if (!db()) return NextResponse.json({ erro: "Base de dados não ligada." }, { status: 503 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const percent = Number(corpo.comissao);
  if (!(percent >= 0 && percent <= 50)) return NextResponse.json({ erro: "A comissão deve ficar entre 0 e 50." }, { status: 400 });
  await definirComissao(percent);
  return NextResponse.json({ ok: true });
}
