import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { clientIp, limiteTentativas, definirSessao } from "@/lib/sessao";
import { utilizadorPorEmail, criarUtilizador, db, notificarAdministracao } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Candidatura pública de profissional: cria a conta (papel profissional) e a
// ficha em 'em_analise'. Sem aprovação, a profissional não recebe pedidos —
// o painel e o /profissional mostram o estado honestamente.
export async function POST(req: Request) {
  const ip = clientIp(new Headers(req.headers));
  if (!limiteTentativas(ip).ok) return erro("Demasiadas tentativas. Tente novamente mais tarde.", 429);
  if (!db()) return erro("Base de dados não ligada — não é possível candidatarse agora.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }

  const nome = String(corpo.nome ?? "").trim();
  const email = String(corpo.email ?? "").trim().toLowerCase();
  const senha = String(corpo.password ?? "");
  const telefone = String(corpo.telefone ?? "").trim();
  const zona = String(corpo.zona ?? "").trim();
  const apresentacao = String(corpo.apresentacao ?? "").trim();

  if (!nome || nome.length < 2) return erro("Indica o teu nome completo.");
  if (!EMAIL_RE.test(email)) return erro("Indica um email válido.");
  if (senha.length < 8) return erro("A palavra-passe deve ter pelo menos 8 carateres.");
  if (zona.length < 2) return erro("Diz em que zona aceita trabalhar.");
  if (apresentacao.length < 20) return erro("Escreve uma breve apresentação (pelo menos 20 carateres).");
  if (await utilizadorPorEmail(email)) return erro("Já existe uma conta com este email.");

  const hash = bcrypt.hashSync(senha, 12);
  const id = await criarUtilizador(nome, email, hash, "profissional", telefone);
  if (!id) return erro("Não foi possível criar a conta agora. Tenta outra vez.", 503);
  const p = db()!;
  const ficha = await p.query(
    "INSERT INTO workers (user_id, nome, telefone, zona, apresentacao, estado) VALUES ($1,$2,$3,$4,$5,'em_analise') RETURNING id",
    [id, nome, telefone || null, zona.slice(0, 80), apresentacao.slice(0, 1200)],
  );
  if (!ficha.rows[0]) return erro("Não foi possível criar a candidatura. Tenta outra vez.", 503);
  await definirSessao({ id, nome, email, papel: "profissional" });
  await notificarAdministracao(email, `Nova candidatura de profissional: ${nome} (zona: ${zona.slice(0, 40)})`);
  return NextResponse.json({ ok: true, papel: "profissional", nome, workerId: String(ficha.rows[0].id) });
}
