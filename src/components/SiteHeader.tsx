import Link from "next/link";
import Logotipo from "@/components/Logotipo";
import Icone from "@/components/Icones";

const menu = [
  { href: "/", label: "Início", ativo: true },
  { href: "/servicos", label: "Serviços", seta: true },
  { href: "#como-funciona", label: "Como Funciona" },
  { href: "/precos", label: "Preços" },
  { href: "/galeria", label: "Galeria" },
  { href: "#testemunhos", label: "Testemunhos" },
  { href: "#contactos", label: "Contactos" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 bg-white px-3.5 py-3 shadow-[0_2px_12px_rgba(18,59,103,0.07)] sm:px-5 lg:px-8">
      <Logotipo />

      <nav className="hidden items-center gap-6 text-[14px] text-marinho xl:flex" aria-label="Principal">
        {menu.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.ativo ? "page" : undefined}
            className={`inline-flex items-center gap-1 hover:text-azul ${item.ativo ? "font-semibold text-azul" : ""}`}
          >
            {item.label}
            {item.seta && <Icone nome="chevronBaixo" size={14} />}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2.5">
        <Link href="/entrar" className="rounded-lg bg-azul px-3 py-2 text-xs font-bold text-white hover:bg-[#127bc4] sm:px-5 sm:text-sm">
          Entrar
        </Link>
        <Link href="/registar" className="rounded-lg bg-amarelo px-3 py-2 text-xs font-bold text-marinho hover:brightness-95 sm:px-5 sm:text-sm">
          Registar
        </Link>
        <Link href="/tornar-se-profissional" className="hidden rounded-lg border border-[#d6e4f2] px-3 py-2 text-xs font-bold text-marinho hover:bg-fundo sm:inline-block sm:text-sm">
          Ser profissional
        </Link>
        <details className="relative xl:hidden">
          <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-[#d6e4f2] text-marinho" aria-label="Abrir menu">
            <span className="text-lg leading-none" aria-hidden="true">☰</span>
          </summary>
          <nav aria-label="Principal (telemóvel)" className="absolute right-0 z-40 mt-2 flex w-56 flex-col rounded-xl bg-white p-2 shadow-lg ring-1 ring-[#e3ecf7]">
            {menu.map((item) => (
              <Link key={item.label} href={item.href} className="rounded-lg px-3 py-2 text-sm text-marinho hover:bg-fundo">
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
