"use client";

import * as React from "react";
import Link from "next/link";
import Icone, { type IconeNome } from "@/components/Icones";
import Logotipo from "@/components/Logotipo";
import { useConteudo } from "@/lib/store";

function Titulo({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-center text-3xl font-extrabold text-marinho">
      {children}
    </h2>
  );
}

export function ComoFunciona() {
  const { passos } = useConteudo();
  return (
    <section id="como-funciona" aria-labelledby="titulo-como-funciona" className="bg-white px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-como-funciona">Como funciona</Titulo>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {passos.map((p, i) => (
            <li key={`${i}-${p.titulo.slice(0, 12)}`} className="relative rounded-2xl bg-fundo p-6 text-center shadow-sm">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-azul text-lg font-bold text-white">{i + 1}</span>
              <Icone nome={p.icone as IconeNome} size={34} className="mx-auto mb-2 text-azul" />
              <h3 className="text-lg font-bold text-marinho">{p.titulo}</h3>
              <p className="mt-1 text-sm text-[#3d5168]">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Beneficios() {
  const { beneficios } = useConteudo();
  return (
    <section aria-labelledby="titulo-beneficios" className="bg-fundo px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-beneficios">Porque escolher a Sua Casa Brilhando</Titulo>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {beneficios.map((b, i) => (
            <li key={`${i}-${b.titulo.slice(0, 12)}`} className="rounded-2xl bg-white p-5 shadow-sm">
              <Icone nome={b.icone as IconeNome} size={30} className="mb-3 text-turquesa" />
              <h3 className="font-bold text-marinho">{b.titulo}</h3>
              <p className="mt-1 text-sm text-[#3d5168]">{b.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Secção de testemunhos: só volta quando houver avaliações reais do site.

// Testemunhos com avaliações REAIS de clientes — sem nada fictício (regra NADA DEMO).
export function Testemunhos() {
  const [av, setAv] = React.useState<{ nome: string; nota: number; comentario: string; quando: string }[] | null>(null);
  React.useEffect(() => {
    fetch("/api/avaliacoes").then((r) => r.json()).then((d) => setAv(d.avaliacoes ?? [])).catch(() => setAv([]));
  }, []);
  return (
    <section id="testemunhos" aria-labelledby="titulo-testemunhos" className="bg-white px-5 py-14 lg:px-8">
      <Titulo id="titulo-testemunhos">Testemunhos</Titulo>
      <p className="mx-auto mt-3 max-w-[680px] text-center text-[15px] text-[#5b6b7d]">Só aparecem aqui avaliações verdadeiras de quem já usou o serviço.</p>
      {av === null ? (
        <p className="mt-8 text-center text-sm text-[#5b6b7d]">A carregar…</p>
      ) : av.length === 0 ? (
        <p className="mt-8 rounded-xl bg-fundo px-5 py-4 text-center text-sm text-[#3d5168]">Ainda sem avaliações — assim que os clientes avaliarem os serviços, aparecem aqui.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {av.map((a, i) => (
            <article key={i} className="rounded-2xl bg-fundo p-5 shadow-sm">
              <p className="text-[#f59e0b]" aria-label={`${a.nota} de 5 estrelas`}>{"★".repeat(a.nota)}<span className="opacity-30">{"★".repeat(5 - a.nota)}</span></p>
              {a.comentario && <p className="mt-2 text-sm text-[#1d2b3a]">{a.comentario}</p>}
              <p className="mt-3 text-xs font-bold text-marinho">{a.nome}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function Faq() {  const { faq } = useConteudo();
  return (
    <section aria-labelledby="titulo-faq" className="bg-fundo px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Titulo id="titulo-faq">Perguntas frequentes</Titulo>
        <div className="mt-8 space-y-3">
          {faq.map((f, i) => (
            <details key={`${i}-${f.pergunta.slice(0, 12)}`} className="group rounded-xl bg-white p-4 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-marinho">
                {f.pergunta}
                <span className="text-azul transition group-open:rotate-180" aria-hidden="true">
                  <Icone nome="chevronBaixo" size={20} />
                </span>
              </summary>
              <p className="mt-3 text-sm text-[#3d5168]">{f.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contactos() {
  const { contactos } = useConteudo();
  const itens = [
    { icone: "email", titulo: "Email", valor: contactos.email },
    { icone: "telefone", titulo: "Telefone", valor: contactos.telefone },
    { icone: "localizacao", titulo: "Morada", valor: contactos.morada },
  ] as const;
  return (
    <section id="contactos" aria-labelledby="titulo-contactos" className="bg-white px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Titulo id="titulo-contactos">Contactos</Titulo>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {itens.map((i) => (
            <li key={i.titulo} className="flex items-center gap-4 rounded-2xl bg-fundo p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-azul text-white">
                <Icone nome={i.icone} size={22} />
              </span>
              <div>
                <p className="text-sm font-bold text-marinho">{i.titulo}</p>
                <p className="text-sm text-[#5b6b7d]">{i.valor}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function RodapePublico() {
  return (
    <footer className="bg-marinho px-5 py-10 text-white lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="rounded-xl bg-white/95 p-3 w-fit">
            <Logotipo ligacao={false} />
          </div>
          <p className="mt-3 text-sm text-[#c9d9ea]">Redes sociais: [a definir pelo cliente]</p>
        </div>
        <nav aria-label="Informação legal" className="flex flex-col gap-2 text-sm">
          <p className="font-bold">Informação legal</p>
          <Link href="/termos" className="hover:underline">Termos e condições</Link>
          <Link href="/privacidade" className="hover:underline">Política de privacidade</Link>
          <Link href="/cancelamento" className="hover:underline">Cancelamento</Link>
        </nav>
        <nav aria-label="Atalhos" className="flex flex-col gap-2 text-sm">
          <p className="font-bold">Atalhos</p>
          <Link href="/servicos" className="hover:underline">Serviços</Link>
          <Link href="/entrar" className="hover:underline">Entrar</Link>
          <Link href="/registar" className="hover:underline">Registar</Link>
          <Link href="/tornar-se-profissional" className="hover:underline">Ser profissional</Link>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-6xl border-t border-white/15 pt-5 text-xs text-[#9fb6cf]">
        © SUA CASA BRILHANDO.
      </p>
    </footer>
  );
}
