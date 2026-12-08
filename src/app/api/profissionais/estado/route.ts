import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { mudarProfissional, db, notificarPara } from "@/lib/db";

const AVISOS: Record<string, string> = {
  aprovada: "A sua candidatura foi aprovada. Bem-vinda — já pode receber pedidos.",
  suspensa: "A sua conta de profissional foi suspensa pela administração.",
  recusada: "A sua candidatura não foi aprovada desta vez. Fale com a administração para mais detalhes.",
};

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return NextResponse.json({ erro: "Só a administração muda estados de conta." }, { status: 403 });
  if (!db()) return NextResponse.json({ erro: "Base de dados não ligada." }, { status: 503 });
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(corpo.id ?? "");
  const estado = String(corpo.estado ?? "");
  const ok = await mudarProfissional(id, estado);
  if (!ok) return NextResponse.json({ erro: "Estado inválido ou conta inexistente." }, { status: 404 });
  const aviso = AVISOS[estado];
  if (aviso) {
    const p = db()!;
    const r = await p.query('SELECT u.email FROM workers w JOIN users u ON u.id = w.user_id WHERE w.id = $1 LIMIT 1', [id]);
    const email = r.rows[0]?.email ? String(r.rows[0].email) : null;
    if (email) await notificarPara(email, aviso);
  }
  return NextResponse.json({ ok: true });
}
