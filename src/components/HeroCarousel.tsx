"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useConteudo } from "@/lib/store";

const INTERVALO_MS = 6000;

export default function HeroCarousel() {
  const slides = useConteudo().slides;
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const total = slides.length;

  const anterior = useCallback(() => setAtual((i) => (i - 1 + total) % total), [total]);
  const seguinte = useCallback(() => setAtual((i) => (i + 1) % total), [total]);

  // o conteúdo pode chegar do servidor com menos slides — recua para o 1.º
  useEffect(() => { if (atual >= total) setAtual(0); }, [total, atual]);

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
      className="relative min-h-[365px] overflow-hidden bg-gradient-to-r from-[#eef7fe] to-[#cfe6fb]"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/* Uma fotografia por slide; a troca é feita com transição de opacidade */}
      {slides.map((s, i) => (
        <div
          key={`${i}-${s.titulo.slice(0, 12)}`}
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 w-[50%] bg-cover bg-[position:left_center] transition-opacity duration-700 ${i === atual ? "opacity-100" : "opacity-0"}`}
          style={{ backgroundImage: `url(${s.imagem})` }}
        />
      ))}
      {/* Véu branco à esquerda para leitura do texto */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/10 to-transparent" />

      <div className="relative z-10 w-full max-w-[58%] py-10 pl-6 pr-5 sm:py-12 sm:pl-14 sm:pr-6">
        <h1 className="text-[30px] font-extrabold leading-[1.12] text-marinho sm:text-[52px] sm:leading-[1.08]">
          {slide.titulo}
          <span className="block text-azul">{slide.destaque}</span>
        </h1>
        <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.5] text-[#1d2b3a] sm:mt-4 sm:text-[21px] sm:leading-[1.45]">{slide.texto}</p>
        <Link
          href="/servicos"
          className="mt-5 inline-block rounded-lg bg-amarelo px-5 py-2.5 text-[15px] font-bold text-marinho shadow-sm hover:brightness-95 sm:mt-6 sm:px-8 sm:py-3 sm:text-[18px]"
        >
          Pedir Serviço Agora →
        </Link>
      </div>

      <button
        type="button"
        onClick={anterior}
        aria-label="Slide anterior"
        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl text-azul shadow hover:bg-fundo"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={seguinte}
        aria-label="Slide seguinte"
        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl text-azul shadow hover:bg-fundo"
      >
        ›
      </button>

      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
        {slides.map((s, i) => (
          <button
            key={`${i}-${s.titulo.slice(0, 12)}`}
            type="button"
            onClick={() => setAtual(i)}
            aria-label={`Ir para o slide ${i + 1}`}
            aria-current={i === atual}
            className={`h-2 rounded-full transition-all ${i === atual ? "w-5 bg-white" : "w-2 bg-white/70"}`}
          />
        ))}
      </div>
    </section>
  );
}
