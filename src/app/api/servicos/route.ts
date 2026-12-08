export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { guardarServico, criarServico, db } from "@/lib/db";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess || sess.papel !== "admin") return erro("Só a administração muda o catálogo.", 403);
  if (!db()) return erro("Base de dados não ligada.", 503);
  const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const acao = String(corpo.acao ?? "");
  if (acao === "guardar") {
    const slug = String(corpo.slug ?? "");
    if (!slug) return erro("Serviço inválido.");
    await guardarServico(slug, {
      nome: corpo.nome !== undefined ? String(corpo.nome) : undefined,
      sub: corpo.sub !== undefined ? String(corpo.sub) : undefined,
      precoCents: corpo.precoCents !== undefined ? Number(corpo.precoCents) : undefined,
      duracaoH: corpo.duracaoH !== undefined ? Number(corpo.duracaoH) : undefined,
      ativo: corpo.ativo !== undefined ? Boolean(corpo.ativo) : undefined,
    });
    return NextResponse.json({ ok: true });
  }
  if (acao === "criar") {
    const nome = String(corpo.nome ?? "").trim();
    const precoCents = Number(corpo.precoCents ?? 0);
    const duracaoH = Number(corpo.duracaoH ?? 1);
    const categoria = String(corpo.categoria ?? "Limpeza doméstica");
    if (!nome || precoCents < 0) return erro("Indica nome e preço válidos.");
    const slug = await criarServico(nome, precoCents, duracaoH, categoria);
    return NextResponse.json({ ok: true, slug });
  }
  return erro("Ação desconhecida.");
}
