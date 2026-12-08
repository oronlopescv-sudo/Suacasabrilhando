export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { criarPromo, alternarPromo, removerPromo, db } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return erro("Só a administração muda promoções.", 403);
  if (!db()) return erro("Base de dados não ligada.", 503);
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const acao = String(corpo.acao ?? "");
  const codigo = String(corpo.codigo ?? "").trim().toUpperCase();
  if (acao === "criar") {
    const percent = Number(corpo.percent);
    const validade = String(corpo.validade ?? "").slice(0, 10);
    if (!codigo) return erro("Indique um código.");
    if (!(percent >= 1 && percent <= 90)) return erro("A percentagem deve estar entre 1 e 90.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validade)) return erro("Indica a validade do código.");
    await criarPromo(codigo, percent, validade);
    return NextResponse.json({ ok: true });
  }
  if (acao === "alternar") { await alternarPromo(codigo); return NextResponse.json({ ok: true }); }
  if (acao === "remover") { await removerPromo(codigo); return NextResponse.json({ ok: true }); }
  return erro("Ação desconhecida.");
}
