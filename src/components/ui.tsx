"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ESTADO_LABEL, type Estado } from "@/lib/store";

// Lê a query string depois de montar (evita erros de pré-renderização com useSearchParams).
export function useQuery() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  useEffect(() => setQ(new URLSearchParams(window.location.search)), []);
  return q;
}

const BADGE: Record<Estado, string> = {
  pendente_pagamento: "bg-[#fff1c2] text-[#8a5a00]",
  por_atribuir: "bg-[#fff1c2] text-[#8a5a00]",
  aceite: "bg-[#dbeafe] text-[#1d4ed8]",
  confirmado: "bg-[#dbeafe] text-[#1d4ed8]",
  em_execucao: "bg-[#e0e7ff] text-[#3730a3]",
  concluido: "bg-[#d9f7e5] text-[#14803f]",
  cancelado: "bg-[#fde2e2] text-[#b42318]",
  recusado: "bg-[#fde2e2] text-[#b42318]",
  em_disputa: "bg-[#ffe3d8] text-[#b8481f]",
};

export function Badge({ estado }: { estado: Estado }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${BADGE[estado]}`}>{ESTADO_LABEL[estado]}</span>;
}

export function Cartao({ titulo, acao, children, className = "" }: { titulo?: string; acao?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-sm ${className}`}>
      {(titulo || acao) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {titulo && <h2 className="text-base font-bold text-marinho">{titulo}</h2>}
          {acao}
        </div>
      )}
      {children}
    </section>
  );
}

type BtnTipo = "primario" | "secundario" | "perigo" | "sucesso" | "texto";
const BTN: Record<BtnTipo, string> = {
  primario: "bg-azul text-white hover:bg-[#127bc4]",
  secundario: "border border-[#d6e4f2] bg-white text-marinho hover:bg-fundo",
  perigo: "border border-[#e11d48] bg-white text-[#e11d48] hover:bg-[#fff1f3]",
  sucesso: "bg-verde text-white hover:brightness-95",
  texto: "text-azul hover:underline",
};

export function Btn({
  children,
  tipo = "primario",
  onClick,
  href,
  type = "button",
  disabled,
  className = "",
}: {
  children: ReactNode;
  tipo?: BtnTipo;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  const classe = `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${BTN[tipo]} ${className}`;
  if (href) return <Link href={href} className={classe}>{children}</Link>;
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classe}>
      {children}
    </button>
  );
}

export function Aviso({ tipo = "info", children }: { tipo?: "info" | "erro" | "sucesso"; children: ReactNode }) {
  const c = tipo === "erro" ? "bg-[#fff1f3] text-[#b42318]" : tipo === "sucesso" ? "bg-[#d9f7e5] text-[#14603a]" : "bg-[#eaf4fd] text-marinho";
  return <p role={tipo === "erro" ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${c}`}>{children}</p>;
}

export function Campo({ rotulo, children, ajuda }: { rotulo: string; children: ReactNode; ajuda?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-marinho">
      {rotulo}
      {children}
      {ajuda && <span className="text-xs font-normal text-[#5b6b7d]">{ajuda}</span>}
    </label>
  );
}

export const inputClasse =
  "w-full rounded-lg border border-[#d6e4f2] bg-white px-3 py-2.5 text-sm font-normal text-[#1d2b3a] outline-none focus:border-azul focus:ring-2 focus:ring-azul/20";

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-fundo px-4 py-6 text-center text-sm text-[#5b6b7d]">{children}</p>;
}

export function Pagina({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl">{children}</div>;
}

export function ExigeSessao({ papel, voltar }: { papel: string; voltar: string }) {
  return (
    <Cartao>
      <p className="mb-4 text-sm text-marinho">Esta área é para {papel}. Inicie sessão para continuar.</p>
      <Btn href={`/entrar?voltar=${encodeURIComponent(voltar)}`}>Iniciar sessão</Btn>
    </Cartao>
  );
}

export function Tabela({ cabecalhos, children }: { cabecalhos: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-[#5b6b7d]">
          <tr className="border-b border-[#e3ecf7]">
            {cabecalhos.map((h) => (
              <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`border-b border-[#f0f5fb] px-3 py-3 align-middle ${className}`}>{children}</td>;
}
