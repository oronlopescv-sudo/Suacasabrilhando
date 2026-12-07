"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { slides } from "@/lib/demo";

const INTERVALO_MS = 6000;

export default function HeroCarousel() {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = slides.length;

  const anterior = useCallback(() => setAtual((i) => (i - 1 + total) % total), [total]);
  const seguinte = useCallback(() => setAtual((i) => (i + 1) % total), [total]);

  useEffect(() => {
    if (pausado) return;
    const t = setInterval(seguinte, INTERVALO_MS);
    return () => clearInterval(t);
  }, [pausado, seguinte]);

  const slide = slides[atual];

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques"
      className="relative grid min-h-[330px] grid-cols-1 bg-gradient-to-r from-[#f4fbff] to-[#e6f3fd] md:grid-cols-[1.1fr_1fr]"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <div className="py-11 pl-14 pr-8 md:pl-14 md:pr-10">
        <h1 className="text-4xl font-extrabold leading-tight text-marinho">
          {slide.titulo}
          <span className="block text-azul">{slide.destaque}</span>
        </h1>
        <p className="mt-4 whitespace-pre-line text-base">{slide.texto}</p>
        <Link href="/servicos" className="mt-5 inline-block rounded-lg bg-amarelo px-5 py-2.5 text-sm font-bold text-marinho hover:brightness-95">
          Pedir Serviço Agora →
        </Link>
      </div>

      <div
        role="img"
        aria-label={`Imagem de destaque ${atual + 1}: [substituir por fotografia real]`}
        className="flex min-h-[330px] items-center justify-center bg-gradient-to-br from-[#cfe6fb] to-[#9fd0f5] text-sm text-marinho"
      >
        [Foto {atual + 1}: substituir por fotografia real]
      </div>

      <button
        type="button"
        onClick={anterior}
        aria-label="Slide anterior"
        className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl text-azul shadow hover:bg-fundo"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={seguinte}
        aria-label="Slide seguinte"
        className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl text-azul shadow hover:bg-fundo"
      >
        ›
      </button>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {slides.map((s, i) => (
          <button
            key={s.titulo}
            type="button"
            onClick={() => setAtual(i)}
            aria-label={`Ir para o slide ${i + 1}`}
            aria-current={i === atual}
            className={`h-2 rounded-full bg-white/70 transition-all ${i === atual ? "w-5 bg-white" : "w-2"}`}
          />
        ))}
      </div>
    </section>
  );
}
