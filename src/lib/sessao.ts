import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

// Sessão de conta: cookie httpOnly assinado (HMAC com APP_SECRET).
// Sem APP_SECRET no ambiente, a sessão simplesmente não assina (nada finge).

const NOME = "sessao_sc";

function segredo(): string | null {
  const s = process.env.APP_SECRET;
  return s ? s.trim() : null;
}

export type Sessao = { id: number; nome: string; email: string; papel: string; workerId?: string; telefone?: string };

export async function definirSessao(u: { id: number; nome: string; email: string; papel: string; workerId?: string; telefone?: string }): Promise<void> {
  const s = segredo();
  if (!s) return;
  const carga = JSON.stringify({ id: u.id, nome: u.nome, email: u.email, papel: u.papel, exp: Date.now() + 30 * 24 * 3600 * 1000, workerId: u.workerId, telefone: u.telefone });
  const b64 = Buffer.from(carga).toString("base64url");
  const hmac = crypto.createHmac("sha256", s).update(b64).digest("base64url");
  // Secure só quando o site corre por HTTPS (COOKIE_SECURE=true no ambiente);
  // em HTTP simples os navegadores descartariam o cookie e a sessão "deslogava".
  (await cookies()).set(NOME, `${b64}.${hmac}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 30 * 24 * 3600,
  });
}

export async function sairSessao(): Promise<void> {
  (await cookies()).delete(NOME);
}

export async function lerSessao(): Promise<Sessao | null> {
  const s = segredo();
  if (!s) return null;
  const bruto = (await cookies()).get(NOME)?.value;
  if (!bruto || !bruto.includes(".")) return null;
  const [b64, hmac] = bruto.split(".");
  const esperado = crypto.createHmac("sha256", s).update(b64).digest("base64url");
  if (hmac.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(esperado))) return null;
  try {
    const d = JSON.parse(Buffer.from(b64, "base64url").toString());
    if (typeof d.exp !== "number" || d.exp < Date.now()) return null;
    return { id: d.id, nome: d.nome, email: d.email, papel: d.papel, workerId: d.workerId, telefone: d.telefone };
  } catch {
    return null;
  }
}

// Limite de tentativas por IP (em memória): 8 tentativas / 15 minutos.
const tentativas = new Map<string, { n: number; ate: number }>();

export function clientIp(h: Headers): string {
  const xff = h.get("x-forwarded-for");
  const ip = (xff ? xff.split(",")[0] : "") || h.get("x-real-ip") || "desconhecido";
  return ip.trim().slice(0, 64);
}

export function limiteTentativas(ip: string): { ok: boolean; retrySegundos?: number } {
  const agora = Date.now();
  const t = tentativas.get(ip);
  if (t && t.ate > agora) {
    if (t.n >= 8) return { ok: false, retrySegundos: Math.ceil((t.ate - agora) / 1000) };
  }
  return { ok: true };
}

export function contarTentativa(ip: string): void {
  const agora = Date.now();
  const t = tentativas.get(ip);
  if (!t || t.ate < agora) tentativas.set(ip, { n: 1, ate: agora + 15 * 60_000 });
  else t.n += 1;
}
