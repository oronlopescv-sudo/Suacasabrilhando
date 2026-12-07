import Link from "next/link";

// Marca desenhada em SVG: casa azul com sol amarelo e ondas turquesa.
export function MarcaCasa({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 110 84" className={className}>
      <circle cx="88" cy="14" r="9" fill="#FFC928" />
      <path d="M4 46L55 6l51 40-8 8-43-34-43 34z" fill="#168DE2" />
      <path d="M24 52L55 28l31 24v22H24z" fill="#168DE2" />
      <rect x="30" y="50" width="11" height="10" rx="1.5" fill="#ffffff" />
      <rect x="69" y="50" width="11" height="10" rx="1.5" fill="#ffffff" />
      <rect x="48" y="58" width="14" height="16" rx="1.5" fill="#FFC928" />
      <path d="M2 78c12-8 24-8 36 0s24 8 36 0 24-8 34 0" fill="none" stroke="#21B8D5" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 83c10-6 20-6 30 0s20 6 30 0 20-6 28 0" fill="none" stroke="#21B8D5" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

// Versão horizontal (cabeçalho) ou vertical (barras laterais dos painéis).
export default function Logotipo({
  vertical = false,
  ligacao = true,
  className = "",
}: {
  vertical?: boolean;
  ligacao?: boolean;
  className?: string;
}) {
  const conteudo = (
    <span className={`inline-flex ${vertical ? "flex-col items-center text-center" : "items-center"} gap-2 ${className}`}>
      <MarcaCasa className={vertical ? "h-14 w-auto" : "h-12 w-auto shrink-0"} />
      <span className="leading-none">
        <span className="block text-[20px] font-black tracking-tight text-azul">SUA CASA</span>
        <span className="block text-[20px] font-black tracking-tight text-dourado">BRILHANDO</span>
        <span className="mt-1 block text-[10px] font-medium text-azul">A limpeza que a sua casa merece!</span>
      </span>
    </span>
  );
  if (!ligacao) return conteudo;
  return (
    <Link href="/" aria-label="SUA CASA BRILHANDO - início" className="inline-block">
      {conteudo}
    </Link>
  );
}
