import Link from "next/link";

const menu = [
  { href: "/", label: "Início" },
  { href: "/servicos", label: "Serviços ▾" },
  { href: "/como-funciona", label: "Como Funciona" },
  { href: "/precos", label: "Preços" },
  { href: "/testemunhos", label: "Testemunhos" },
  { href: "/contactos", label: "Contactos" },
];

export default function SiteHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#e3ecf7] bg-white px-6 py-3">
      <Link href="/" className="flex items-center gap-2" aria-label="SUA CASA BRILHANDO - início">
        <span className="relative h-11 w-13 rounded-xl bg-azul" aria-hidden="true">
          <span className="absolute bottom-2 left-2 right-2 h-3 rounded bg-amarelo" />
        </span>
        <span className="leading-none">
          <span className="block text-lg font-extrabold text-azul">
            SUA CASA <span className="text-[#f5b400]">BRILHANDO</span>
          </span>
          <span className="mt-0.5 block text-[10px] font-medium text-[#5b6b7d]">A limpeza que a sua casa merece!</span>
        </span>
      </Link>

      <nav className="hidden items-center gap-4 text-[13px] lg:flex" aria-label="Principal">
        {menu.map((item) => (
          <Link key={item.href} href={item.href} className="hover:text-azul">
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <Link href="/entrar" className="rounded-md bg-azul px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#127bc4]">
          Entrar
        </Link>
        <Link href="/registar" className="rounded-md bg-amarelo px-4 py-1.5 text-sm font-semibold text-marinho hover:brightness-95">
          Registar
        </Link>
      </div>
    </header>
  );
}
