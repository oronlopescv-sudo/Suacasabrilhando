export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { clientIp, limiteTentativas, contarTentativa, definirSessao } from "@/lib/sessao";
import { utilizadorPorEmail, db } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

export async function POST(req: Request) {
  const ip = clientIp(new Headers(req.headers));
  const lim = limiteTentativas(ip);
  if (!lim.ok) return erro("Demasiadas tentativas. Tente dentro de alguns minutos.", 429);
  if (!db()) return erro("Base de dados não ligada — não é possível entrar agora.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }
  const email = String(corpo.email ?? "").trim().toLowerCase();
  const senha = String(corpo.password ?? "");

  const u = await utilizadorPorEmail(email);
  if (!u) {
    // corre bcrypt na mesma para não revelar quais emails existem
    bcrypt.compareSync(senha, "$2a$12$C6UzMDM.H6dfI/f/IKcEeO7ZBp1Jq1T9xvXv7jM8yT6Qv5xuYm3Qm");
    contarTentativa(ip);
    return erro("Email ou palavra-passe incorretos.", 401);
  }
  if (!bcrypt.compareSync(senha, String(u.senha_hash))) {
    contarTentativa(ip);
    return erro("Email ou palavra-passe incorretos.", 401);
  }
  await definirSessao({ id: Number(u.id), nome: String(u.nome), email: String(u.email), papel: String(u.papel), workerId: u.worker_id != null ? String(u.worker_id) : undefined, telefone: String(u.telefone ?? "") });
  return NextResponse.json({ ok: true, papel: u.papel, nome: u.nome, workerId: u.worker_id });
}
