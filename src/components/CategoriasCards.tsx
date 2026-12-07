import Link from "next/link";
import { categorias } from "@/lib/demo";

const icones: Record<string, string> = { home: "⌂", building: "▦", broom: "✦", bed: "▭" };

export default function CategoriasCards() {
  return (
    <div className="grid grid-cols-2 gap-3.5 px-6 pb-6 pt-4 lg:grid-cols-4">
      {categorias.map((c) => (
        <Link
          key={c.slug}
          href={`/servicos?categoria=${c.slug}`}
          className={`${c.cor} flex min-h-[132px] flex-col items-center justify-center rounded-xl p-4 text-center text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg`}
        >
          <span className="mb-1 text-3xl" aria-hidden="true">{icones[c.icone]}</span>
          <strong className="text-base leading-tight">{c.titulo}</strong>
          <small className="mt-1 text-xs opacity-95">{c.sub}</small>
        </Link>
      ))}
    </div>
  );
}
