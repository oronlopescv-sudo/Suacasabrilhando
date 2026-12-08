import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { atualizarPerfil } from "@/lib/db";

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return NextResponse.json({ erro: "Sessão expirada. Entre novamente." }, { status: 401 });
  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 }); }
  const nome = String(corpo.nome ?? "").trim();
  const telefone = String(corpo.telefone ?? "").trim();
  if (nome.length < 2) return NextResponse.json({ erro: "Indica o teu nome." }, { status: 400 });

  // A zona e a apresentação são dos perfis de profissional; a administração
  // valida a candidatura, e a profissional pode mantê-las actualizadas.
  const extra = sess.papel === "profissional" ? {
    ...(corpo.zona !== undefined ? { zona: String(corpo.zona) } : {}),
    ...(corpo.apresentacao !== undefined ? { apresentacao: String(corpo.apresentacao) } : {}),
  } : undefined;
  if (extra?.zona !== undefined && extra.zona.trim().length < 2) {
    return NextResponse.json({ erro: "Indica a zona onde aceita trabalhar." }, { status: 400 });
  }
  if (extra?.apresentacao !== undefined && extra.apresentacao.trim().length < 20) {
    return NextResponse.json({ erro: "A apresentação precisa de pelo menos 20 carateres." }, { status: 400 });
  }

  const ok = await atualizarPerfil(sess.email, nome, telefone, extra);
  if (!ok) return NextResponse.json({ erro: "Base de dados não ligada — o perfil não ficou guardado." }, { status: 503 });
  return NextResponse.json({ ok: true });
}
