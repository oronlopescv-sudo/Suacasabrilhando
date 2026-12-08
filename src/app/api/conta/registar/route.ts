export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { clientIp, limiteTentativas, contarTentativa, definirSessao } from "@/lib/sessao";
import { utilizadorPorEmail, criarUtilizador, db } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

export async function POST(req: Request) {
  const ip = clientIp(new Headers(req.headers));
  const lim = limiteTentativas(ip);
  if (!lim.ok) return erro("Demasiadas tentativas. Tente novamente mais tarde.", 429);
  if (!db()) return erro("Base de dados não ligada — não é possível criar conta agora.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }

  const nome = String(corpo.nome ?? "").trim();
  const email = String(corpo.email ?? "").trim().toLowerCase();
  const senha = String(corpo.password ?? "");
  const telefone = String(corpo.telefone ?? "").trim();

  if (!nome || nome.length < 2) return erro("Indica o teu nome.");
  if (!EMAIL_RE.test(email)) return erro("Indica um email válido.");
  if (senha.length < 8) return erro("A palavra-passe deve ter pelo menos 8 carateres.");
  if (await utilizadorPorEmail(email)) return erro("Já existe uma conta com este email.");

  const hash = bcrypt.hashSync(senha, 12);
  const id = await criarUtilizador(nome, email, hash, "cliente", telefone);
  if (!id) return erro("Não foi possível criar a conta agora. Tenta outra vez.", 503);
  await definirSessao({ id, nome, email, papel: "cliente" });
  return NextResponse.json({ ok: true, papel: "cliente", nome });
}
