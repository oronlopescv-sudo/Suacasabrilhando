"use client";

import Link from "next/link";
import CarrosselGaleria from "@/components/CarrosselGaleria";
import { useStore } from "@/lib/store";

// Bloco da galeria na página inicial, ligado às fotografias e aos comentários guardados.
export default function GaleriaDestaque() {
  const { estado } = useStore();
  return (
    <section id="galeria" className="bg-[#f2f8ff] px-5 py-12 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-marinho">Galeria</h2>
            <p className="text-[#5b6b7d]">Trabalhos realizados e comentários dos nossos clientes.</p>
          </div>
          <Link href="/galeria" className="rounded-lg border border-[#d6e4f2] bg-white px-4 py-2 text-sm font-semibold text-marinho hover:bg-fundo">Ver galeria completa</Link>
        </div>
        <CarrosselGaleria itens={estado.galeria} />
      </div>
    </section>
  );
}
