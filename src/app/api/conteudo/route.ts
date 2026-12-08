import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { gravarConteudoSite, db } from "@/lib/db";
import { CONTEUDO_PADRAO, type ConteudoSite, type SlideConteudo, type PassoConteudo, type BeneficioConteudo, type PerguntaConteudo } from "@/lib/conteudo";

function erro(m: string, estado = 400) { return NextResponse.json({ erro: m }, { status: estado }); }

// Toma só as chaves conhecidas, com textos limitados e valores seguros —
// o resto (formato, tipo, tamanho) é validado aqui antes de tocar a base.
function limpar(corpo: Record<string, unknown>): ConteudoSite | null {
  const texto = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
  const imagem = (v: unknown) => texto(v, 200).replace(/[<>"'\\]/g, "");

  const slides = Array.isArray(corpo.slides) ? corpo.slides.map((s): SlideConteudo => ({
    titulo: texto((s as Record<string, unknown>).titulo, 90),
    imagem: imagem((s as Record<string, unknown>).imagem) || "/imagens/hero-foto-direita-mockup.jpg",
    destaque: texto((s as Record<string, unknown>).destaque, 60),
    texto: texto((s as Record<string, unknown>).texto, 220),
  })).filter((s) => s.titulo) : [];
  if (slides.length < 1 || slides.length > 8) return null;

  const passos = Array.isArray(corpo.passos) ? corpo.passos.map((p): PassoConteudo => ({
    titulo: texto((p as Record<string, unknown>).titulo, 60),
    texto: texto((p as Record<string, unknown>).texto, 220),
    icone: texto((p as Record<string, unknown>).icone, 30) || "lista",
  })).filter((p) => p.titulo) : [];
  if (passos.length < 1 || passos.length > 3) return null;

  const beneficios = Array.isArray(corpo.beneficios) ? corpo.beneficios.map((b): BeneficioConteudo => ({
    titulo: texto((b as Record<string, unknown>).titulo, 60),
    texto: texto((b as Record<string, unknown>).texto, 220),
    icone: texto((b as Record<string, unknown>).icone, 30) || "check",
  })).filter((b) => b.titulo) : [];
  if (beneficios.length < 1 || beneficios.length > 6) return null;

  const faq = Array.isArray(corpo.faq) ? corpo.faq.map((f): PerguntaConteudo => ({
    pergunta: texto((f as Record<string, unknown>).pergunta, 160),
    resposta: texto((f as Record<string, unknown>).resposta, 600),
  })).filter((f) => f.pergunta) : [];
  if (faq.length < 1 || faq.length > 12) return null;

  const c = (corpo.contactos ?? {}) as Record<string, unknown>;
  return {
    slides,
    passos,
    beneficios,
    faq,
    contactos: { email: texto(c.email, 120), telefone: texto(c.telefone, 60), morada: texto(c.morada, 180) },
  };
}

export async function POST(req: Request) {
  const sess = await lerSessao();
  if (!sess) return erro("Precisa de sessão.", 401);
  if (sess.papel !== "admin") return erro("Só a administração edita o conteúdo do sítio.", 403);
  if (!db()) return erro("Base de dados não ligada — não é possível guardar agora.", 503);

  let corpo: Record<string, unknown>;
  try { corpo = await req.json(); } catch { return erro("Pedido inválido."); }
  const limpo = limpar(corpo);
  if (!limpo) return erro("Conteúdo inválido — confira as secções e os limites por campo.");

  const ok = await gravarConteudoSite(limpo as unknown as Record<string, unknown>);
  if (!ok) return erro("Não foi possível guardar o conteúdo.", 503);
  return NextResponse.json({ ok: true, conteudo: limpo });
}
