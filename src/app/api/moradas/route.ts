import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { moradasDe, criarMorada, apagarMorada, db } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

// Moradas guardadas do cliente — cada um só vê e mexe nas suas.
export async function GET() {
  const sess = await lerSessao();
  if (!sess) return erro("Sessão expirada. Entre novamente.", 401);
  return NextResponse.json({ ok: true, moradas: await moradasDe(sess.email) });
}

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return erro("Sessão expirada. Entre novamente.", 401);
  if (!db()) return erro("Base de dados não ligada — a morada não ficou guardada.", 503);
  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }
  const titulo = String(corpo.titulo ?? "").trim();
  const morada = String(corpo.morada ?? "").trim();
  const tipoImovel = String(corpo.tipoImovel ?? "").trim();
  const areaRaw = Number(corpo.area);
  const area = isFinite(areaRaw) && areaRaw > 0 ? areaRaw : null;
  const instrucoes = String(corpo.instrucoes ?? "").trim();
  if (titulo.length < 2) return erro("Dá um nome à morada (ex.: Casa, Escritório).");
  if (morada.length < 5) return erro("Escreva a morada completa.");
  const ja = await moradasDe(sess.email);
  if (ja.length >= 10) return erro("Limite de 10 moradas guardadas — remova uma antes de acrescentar.", 409);
  const id = await criarMorada(sess.email, { titulo, morada, tipoImovel, area, instrucoes });
  if (!id) return erro("Não foi possível guardar a morada.", 503);
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req: Request) {
  const sess = await lerSessao();
  if (!sess) return erro("Sessão expirada. Entre novamente.", 401);
  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }
  const id = String(corpo.id ?? "");
  if (!id) return erro("Falta a morada a remover.");
  const ok = await apagarMorada(sess.email, id);
  if (!ok) return erro("Morada não encontrada nas suas", 404);
  return NextResponse.json({ ok: true });
}
