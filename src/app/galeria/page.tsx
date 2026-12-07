"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import CarrosselGaleria from "@/components/CarrosselGaleria";
import { Aviso, Btn, Cartao, inputClasse, useQuery } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Galeria() {
  const { sessao, estado, comentarGaleria } = useStore();
  const q = useQuery();
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");

  const itemUrl = q?.get("item") ?? null;
  const selecionadoId = escolhido ?? itemUrl ?? estado.galeria[0]?.id ?? null;
  const item = estado.galeria.find((g) => g.id === selecionadoId) ?? null;

  const comentar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (texto.trim().length < 3) return setErro("Escreva pelo menos 3 caracteres.");
    if (!comentarGaleria(item.id, texto)) return setErro("Inicie sessão para comentar.");
    setTexto("");
    setErro("");
  };

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#f2f8ff] px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-10">
          <header>
            <h1 className="text-3xl font-extrabold text-marinho">Galeria</h1>
            <p className="mt-2 text-[#5b6b7d]">Veja o nosso trabalho e deixe o seu comentário.</p>
          </header>

          <CarrosselGaleria itens={estado.galeria} />

          <section aria-label="Todas as fotografias" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {estado.galeria.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setEscolhido(g.id)}
                aria-pressed={g.id === selecionadoId}
                className={`overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-2 transition ${g.id === selecionadoId ? "ring-azul" : "ring-transparent hover:ring-[#cfe6fb]"}`}
              >
                <div className="relative h-44 w-full">
                  <Image src={g.imagem} alt={g.titulo} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-marinho">{g.titulo}</h3>
                  <p className="mt-1 text-xs text-[#5b6b7d]">{g.comentarios.length} comentário(s)</p>
                </div>
              </button>
            ))}
          </section>

          {item && (
            <section id="comentarios" className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
              <Cartao>
                <div className="relative h-72 w-full overflow-hidden rounded-xl">
                  <Image src={item.imagem} alt={item.titulo} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
                </div>
                <h2 className="mt-4 text-xl font-extrabold text-marinho">{item.titulo}</h2>
                <p className="mt-1 text-sm text-[#5b6b7d]">{item.legenda}</p>
              </Cartao>

              <Cartao titulo={`Comentários (${item.comentarios.length})`}>
                {item.comentarios.length === 0 ? (
                  <p className="mb-4 text-sm text-[#5b6b7d]">Ainda não há comentários. Seja o primeiro a comentar.</p>
                ) : (
                  <ul className="mb-5 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {item.comentarios.map((c) => (
                      <li key={c.id} className="rounded-xl bg-fundo p-3">
                        <p className="text-sm font-bold text-marinho">{c.autor} <span className="font-normal text-xs text-[#5b6b7d]">· {new Date(c.quando).toLocaleDateString("pt-PT")}</span></p>
                        <p className="mt-1 text-sm text-[#1d2b3a]">{c.texto}</p>
                      </li>
                    ))}
                  </ul>
                )}

                {sessao ? (
                  <form onSubmit={comentar} className="space-y-3">
                    {erro && <Aviso tipo="erro">{erro}</Aviso>}
                    <textarea className={`${inputClasse} min-h-24`} placeholder="Escreva o seu comentário…" maxLength={500} value={texto} onChange={(e) => setTexto(e.target.value)} />
                    <Btn type="submit">Publicar comentário</Btn>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 text-sm text-[#5b6b7d]">
                    <span>Inicie sessão para comentar.</span>
                    <Btn href={`/entrar?voltar=${encodeURIComponent(`/galeria?item=${item.id}`)}`}>Iniciar sessão</Btn>
                    <Link href="/registar" className="font-semibold text-azul hover:underline">Criar conta</Link>
                  </div>
                )}
              </Cartao>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
