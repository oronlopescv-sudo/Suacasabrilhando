export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { sairSessao } from "@/lib/sessao";
export async function POST() {
  await sairSessao();
  return NextResponse.json({ ok: true });
}
