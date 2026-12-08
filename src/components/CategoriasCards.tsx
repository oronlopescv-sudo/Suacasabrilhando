import Link from "next/link";
import { categorias } from "@/lib/conteudo";
import Icone, { type IconeNome } from "@/components/Icones";

// Cartões sobrepostos ao fundo do hero, como no mockup.
export default function CategoriasCards() {
  return (
    <div className="relative z-20 -mt-4 grid grid-cols-2 gap-3.5 px-6 pb-8 lg:grid-cols-4">
      {categorias.map((c) => (
        <Link
          key={c.slug}
          href={`/servicos?categoria=${c.slug}`}
          className={`${c.cor} flex min-h-[150px] flex-col items-center justify-center rounded-2xl p-4 text-center text-white shadow-lg transition hover:-translate-y-0.5`}
        >
          <span className="mb-1" aria-hidden="true"><Icone nome={c.icone as IconeNome} size={40} traco={1.6} /></span>
          <strong className="text-[18px] leading-tight">{c.titulo}</strong>
          <small className="mt-1 text-[12px] opacity-95">{c.sub}</small>
        </Link>
      ))}
    </div>
  );
}
