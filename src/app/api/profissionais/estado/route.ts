export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { mudarProfissional, db } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return NextResponse.json({ erro: "Só a administração muda estados de conta." }, { status: 403 });
  if (!db()) return NextResponse.json({ erro: "Base de dados não ligada." }, { status: 503 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(corpo.id ?? "");
  const estado = String(corpo.estado ?? "");
  const ok = await mudarProfissional(id, estado);
  if (!ok) return NextResponse.json({ erro: "Estado inválido ou conta inexistente." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
