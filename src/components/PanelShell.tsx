"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import Icone, { type IconeNome } from "@/components/Icones";
import Logotipo from "@/components/Logotipo";
import { useStore, type Role } from "@/lib/store";
import { ExigeSessao } from "@/components/ui";

export type MenuItem = { href: string; label: string; icone: IconeNome; ativo?: boolean };
type Tema = "cliente" | "profissional" | "admin";

const temas: Record<Tema, { side: string; ativo: string; inativo: string; main: string; papel: Role; nomePapel: string; voltar: string }> = {
  cliente: {
    side: "bg-marinho",
    ativo: "bg-azul text-white shadow-sm",
    inativo: "text-[#dce8f5] hover:bg-white/10",
    main: "bg-[#f2f8ff]",
    papel: "cliente",
    nomePapel: "Cliente",
    voltar: "/conta",
  },
  profissional: {
    side: "bg-gradient-to-b from-[#5a4ad8] to-[#7b5fe6]",
    ativo: "bg-white text-[#5a4ad8] shadow-sm",
    inativo: "text-white/95 hover:bg-white/10",
    main: "bg-[#f4f5fc]",
    papel: "profissional",
    nomePapel: "Empregada",
    voltar: "/profissional",
  },
  admin: {
    side: "bg-marinho",
    ativo: "bg-azul text-white shadow-sm",
    inativo: "text-[#dce8f5] hover:bg-white/10",
    main: "bg-[#f2f8ff]",
    papel: "admin",
    nomePapel: "Administração",
    voltar: "/admin",
  },
};

export default function PanelShell({
  tema,
  avatar,
  linhaExtra,
  menu,
  titulo,
  iconeTitulo,
  children,
}: {
  tema: Tema;
  avatar?: string;
  linhaExtra?: ReactNode;
  menu: MenuItem[];
  titulo: string;
  iconeTitulo: IconeNome;
  children: ReactNode;
}) {
  const t = temas[tema];
  const { pronto, sessao, logout, estado, marcarNotificacoesLidas } = useStore();
  const router = useRouter();
  const [aberto, setAberto] = useState<"sino" | "menu" | null>(null);

  if (!pronto) return <div className="min-h-screen bg-[#f2f8ff]" aria-busy="true" />;

  const papelCorreto = sessao?.role === t.papel;
  const sair = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[220px_1fr]">
      <aside className={`${t.side} flex flex-col px-3 py-5 text-white`}>
        <div className="mb-5 flex flex-col items-center text-center">
          <Logotipo vertical ligacao={false} className="mb-3 scale-[0.85]" />
          {papelCorreto && (
            <>
              {avatar && tema !== "admin" && (
                <Image src={avatar} alt={`Foto de ${sessao?.nome}`} width={76} height={76} className="mb-2 h-[76px] w-[76px] rounded-full border-[3px] border-white object-cover" />
              )}
              <p className="text-base font-bold">{sessao?.nome}</p>
              {tema !== "admin" && <p className="text-sm opacity-90">{t.nomePapel}</p>}
              {linhaExtra}
            </>
          )}
        </div>
        <nav aria-label="Menu do painel" className="flex flex-col gap-1">
          {menu.map((m) => (
            <Link
              key={m.href + m.label}
              href={m.href}
              aria-current={m.ativo ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] ${m.ativo ? t.ativo + " font-semibold" : t.inativo}`}
            >
              <Icone nome={m.icone} size={18} />
              {m.label}
            </Link>
          ))}
          <button type="button" onClick={sair} className={`mt-3 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[14px] ${t.inativo}`}>
            <Icone nome="sair" size={18} />
            Sair
          </button>
        </nav>
      </aside>

      <div className={`${t.main} px-5 py-5 lg:px-7`}>
        <header className="mb-5 flex items-center justify-between gap-4">
          <h1 className="flex items-center gap-2.5 text-xl font-extrabold text-marinho">
            {tema === "admin" ? (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-azul text-white shadow-sm">
                <Icone nome={iconeTitulo} size={22} />
              </span>
            ) : (
              <Icone nome={iconeTitulo} size={26} className={tema === "profissional" ? "text-[#5a4ad8]" : "text-azul"} />
            )}
            {titulo}
          </h1>
          <div className="relative flex items-center gap-3 text-marinho">
            {tema === "admin" && avatar && (
              <div className="mr-1 hidden items-center gap-2 sm:flex">
                <Image src={avatar} alt="Foto da administração" width={38} height={38} className="h-[38px] w-[38px] rounded-full border-2 border-white object-cover shadow-sm" />
                <span className="hidden leading-tight md:block">
                  <span className="block text-[13px] font-bold">{sessao?.nome ?? "Admin"}</span>
                  <span className="block text-[10px] text-[#5b6b7d]">Administração</span>
                </span>
              </div>
            )}
            <button
              type="button"
              aria-label="Notificações"
              aria-expanded={aberto === "sino"}
              onClick={() => setAberto(aberto === "sino" ? null : "sino")}
              className="relative rounded-lg p-1.5 hover:bg-white"
            >
              <Icone nome="sino" size={22} />
              {estado.notificacoesNovas > 0 && <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#e11d48]" aria-hidden="true" />}
            </button>
            <button
              type="button"
              aria-label="Menu da conta"
              aria-expanded={aberto === "menu"}
              onClick={() => setAberto(aberto === "menu" ? null : "menu")}
              className="rounded-lg p-1.5 hover:bg-white"
            >
              <Icone nome="chevronBaixo" size={18} />
            </button>

            {aberto === "sino" && (
              <div className="absolute right-0 top-11 z-20 w-80 rounded-xl bg-white p-3 text-sm shadow-lg ring-1 ring-[#e3ecf7]">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-bold text-marinho">Notificações</p>
                  {estado.notificacoesNovas > 0 && (
                    <button type="button" onClick={() => { void marcarNotificacoesLidas(); }} className="text-xs font-semibold text-azul hover:underline">
                      Marcar todas como lidas
                    </button>
                  )}
                </div>
                {estado.notificacoes.length === 0 ? (
                  <p className="text-[#5b6b7d]">Sem notificações.</p>
                ) : (
                  <ul className="max-h-72 space-y-2 overflow-y-auto">
                    {estado.notificacoes.slice(0, 10).map((n) => (
                      <li key={n.id} className={`border-b border-[#f0f5fb] pb-2 text-[#1d2b3a] ${n.lida ? "opacity-60" : "font-medium"}`}>
                        {n.texto}
                        <p className="mt-0.5 text-[10px] text-[#5b6b7d]">{new Date(n.quando).toLocaleString("pt-PT")}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {aberto === "menu" && (
              <div className="absolute right-0 top-11 z-20 w-56 rounded-xl bg-white p-2 text-sm shadow-lg ring-1 ring-[#e3ecf7]">
                <p className="px-3 py-2 text-[#5b6b7d]">{sessao?.email}</p>
                <Link href={tema === "cliente" ? "/conta/perfil" : tema === "profissional" ? "/profissional/perfil" : "/admin/definicoes"} className="block rounded-lg px-3 py-2 hover:bg-fundo">
                  Meu perfil
                </Link>
                <button type="button" onClick={sair} className="block w-full rounded-lg px-3 py-2 text-left text-[#b42318] hover:bg-[#fff1f3]">
                  Terminar sessão
                </button>
              </div>
            )}
          </div>
        </header>

        {papelCorreto ? children : <ExigeSessao papel={t.nomePapel} voltar={t.voltar} />}
      </div>
    </div>
  );
}
