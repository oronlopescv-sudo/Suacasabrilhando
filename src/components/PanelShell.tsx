import Link from "next/link";
import { DEMO_LABEL } from "@/lib/demo";

export type MenuItem = { href: string; label: string; icone: string; ativo?: boolean };
type Tema = "cliente" | "profissional" | "admin";

const temas: Record<Tema, { side: string; ativo: string; main: string }> = {
  cliente: { side: "bg-marinho", ativo: "bg-azul text-white", main: "bg-fundo" },
  profissional: { side: "bg-gradient-to-b from-[#4f46e5] to-[#6d4ddf]", ativo: "bg-white text-[#4f46e5]", main: "bg-[#f5f4fd]" },
  admin: { side: "bg-marinho", ativo: "bg-azul text-white", main: "bg-fundo" },
};

export default function PanelShell({
  tema,
  nomeUtilizador,
  papel,
  menu,
  titulo,
  children,
}: {
  tema: Tema;
  nomeUtilizador?: string;
  papel: string;
  menu: MenuItem[];
  titulo: string;
  children: React.ReactNode;
}) {
  const t = temas[tema];
  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[200px_1fr]">
      <aside className={`${t.side} flex flex-col px-2.5 py-4 text-white`}>
        <div className="mb-4 text-center">
          <div className="mx-auto mb-1.5 h-14 w-14 rounded-full border-2 border-white bg-[#c9d9ea]" aria-hidden="true" />
          {nomeUtilizador && <p className="text-sm font-bold">{nomeUtilizador}</p>}
          <p className="text-[11px] opacity-85">{papel}</p>
          <span className="mt-1 inline-block rounded bg-amarelo px-1.5 py-0.5 text-[9px] font-bold text-marinho">{DEMO_LABEL}</span>
        </div>
        <nav aria-label="Menu do painel" className="flex flex-col gap-1">
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] ${m.ativo ? t.ativo + " font-semibold" : "text-[#dce8f5] hover:bg-white/10"}`}
            >
              <span className="w-4 text-center" aria-hidden="true">{m.icone}</span>
              {m.label}
            </Link>
          ))}
          <Link href="/entrar" className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-[#dce8f5] hover:bg-white/10">
            <span className="w-4 text-center" aria-hidden="true">⇥</span>
            Sair
          </Link>
        </nav>
      </aside>
      <div className={`${t.main} px-5 py-4`}>
        <header className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-marinho">{titulo}</h1>
          <span className="text-sm text-[#5b6b7d]" aria-hidden="true">🔔 ▾</span>
        </header>
        {children}
      </div>
    </div>
  );
}
