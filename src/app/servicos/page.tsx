"use client";

import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import { Btn, Cartao, Vazio, useQuery } from "@/components/ui";
import { categorias } from "@/lib/conteudo";
import { formatarEuros, useStore } from "@/lib/store";

export default function Servicos() {
  const { estado, sessao } = useStore();
  const q = useQuery();
  const [cat, setCat] = useState("");

  useEffect(() => {
    if (q) setCat(q.get("categoria") ?? "");
  }, [q]);

  const lista = estado.servicos.filter((s) => s.ativo && (!cat || s.categoria === cat));
  const destinoPedido = (slug: string) =>
    sessao?.role === "cliente" ? `/conta/novo-pedido?servico=${slug}` : `/entrar?voltar=${encodeURIComponent(`/conta/novo-pedido?servico=${slug}`)}`;

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#f2f8ff] px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-2 text-3xl font-extrabold text-marinho">Serviços</h1>
          <p className="mb-6 text-sm text-[#5b6b7d]">Os preços base vêm do catálogo. A administração actualiza os valores no painel quando quiser.</p>
          <div className="mb-6 flex flex-wrap gap-2">
            <button type="button" onClick={() => setCat("")} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${!cat ? "bg-azul text-white" : "bg-white text-marinho"}`}>Todos</button>
            {categorias.map((c) => (
              <button key={c.slug} type="button" onClick={() => setCat(c.slug)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${cat === c.slug ? "bg-azul text-white" : "bg-white text-marinho"}`}>{c.titulo}</button>
            ))}
          </div>
          {lista.length === 0 ? <Vazio>Não há serviços nesta categoria.</Vazio> : (
            <div className="grid gap-4 md:grid-cols-2">
              {lista.map((s) => (
                <Cartao key={s.slug}>
                  <h2 className="text-lg font-bold text-marinho">{s.nome}</h2>
                  <p className="text-sm text-[#5b6b7d]">{s.sub}</p>
                  <p className="mt-3 text-sm">A partir de <strong>{formatarEuros(s.precoBase)}</strong> • duração estimada {s.duracaoH} h</p>
                  {s.opcoes.length > 0 && <p className="mt-1 text-xs text-[#5b6b7d]">Opções: {s.opcoes.map((o) => `${o.nome} (+${formatarEuros(o.preco)})`).join(", ")}</p>}
                  <div className="mt-4"><Btn href={destinoPedido(s.slug)}>Pedir este serviço</Btn></div>
                </Cartao>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
