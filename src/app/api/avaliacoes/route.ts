import { avaliacoesPublicas } from "@/lib/db";

// Testemunhos do sítio público: SÓ avaliações reais (o vazio é honesto).
export async function GET() {
  try {
    return Response.json({ ok: true, avaliacoes: await avaliacoesPublicas() });
  } catch {
    return Response.json({ ok: false, avaliacoes: [] }, { status: 503 });
  }
}
