"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ItemGaleria } from "@/lib/store";

const INTERVALO_MS = 5000;

// Carrossel de fotografias: avança sozinho, pausa com o rato/foco e tem setas e pontos.
export default function CarrosselGaleria({ itens }: { itens: ItemGaleria[] }) {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = itens.length;

  const anterior = useCallback(() => setAtual((i) => (i - 1 + total) % total), [total]);
  const seguinte = useCallback(() => setAtual((i) => (i + 1) % total), [total]);

  useEffect(() => {
    if (pausado || total < 2) return;
    const t = setInterval(seguinte, INTERVALO_MS);
    return () => clearInterval(t);
  }, [pausado, seguinte, total]);

  if (total === 0) return null;
  const item = itens[Math.min(atual, total - 1)];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Galeria em destaque"
      className="relative overflow-hidden rounded-2xl bg-marinho shadow-sm"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <div className="relative h-[320px] w-full sm:h-[420px]">
        <Image key={item.id} src={item.imagem} alt={item.titulo} fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-marinho/90 via-marinho/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 flex flex-wrap items-end justify-between gap-3 p-6 text-white">
          <div>
            <h2 className="text-2xl font-extrabold">{item.titulo}</h2>
            <p className="mt-1 max-w-xl text-sm text-white/90">{item.legenda}</p>
          </div>
          <Link href={`/galeria?item=${item.id}#comentarios`} className="rounded-lg bg-amarelo px-4 py-2 text-sm font-bold text-marinho hover:brightness-95">
            Ver e comentar ({item.comentarios.length})
          </Link>
        </div>
      </div>

      {total > 1 && (
        <>
          <button type="button" onClick={anterior} aria-label="Imagem anterior" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-marinho shadow hover:bg-white">‹</button>
          <button type="button" onClick={seguinte} aria-label="Imagem seguinte" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-marinho shadow hover:bg-white">›</button>
          <div className="absolute right-6 top-4 flex gap-2">
            {itens.map((g, i) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setAtual(i)}
                aria-label={`Ir para ${g.titulo}`}
                aria-current={i === atual}
                className={`h-2.5 rounded-full transition-all ${i === atual ? "w-7 bg-amarelo" : "w-2.5 bg-white/70 hover:bg-white"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
