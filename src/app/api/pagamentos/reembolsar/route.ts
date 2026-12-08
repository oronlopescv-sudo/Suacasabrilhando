export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { reembolsar, db } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return NextResponse.json({ erro: "Só a administração reembolsa." }, { status: 403 });
  if (!db()) return NextResponse.json({ erro: "Base de dados não ligada." }, { status: 503 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(corpo.id ?? "");
  const ok = await reembolsar(id);
  if (!ok) return NextResponse.json({ erro: "Pagamento já reembolsado ou inexistente." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
