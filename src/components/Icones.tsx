import type { ReactNode } from "react";

// Ícones SVG desenhados à mão (traço, cantos arredondados). Sem dependências externas.
const caminhos: Record<string, ReactNode> = {
  casa: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  edificio: (
    <>
      <rect x="4" y="2.5" width="16" height="19" rx="1.5" />
      <path d="M9 6.5h1.5M13.5 6.5H15M9 10.5h1.5M13.5 10.5H15M9 14.5h1.5M13.5 14.5H15M10 21.5v-3h4v3" />
    </>
  ),
  vassoura: (
    <>
      {/* cabo + cerdas (vassoura do mockup, não um lápis) */}
      <path d="M18 2.5L11 9.5" />
      <path d="M12.5 8L16 11.5" strokeLinecap="round" />
      <path d="M15 10.5L21.5 17C21.8 17.3 21.8 17.8 21.4 18.1L18.1 21.4C17.8 21.7 17.3 21.7 17 21.4L10.5 15L15 10.5Z" />
      <path d="M10 14.5l6 6" strokeLinecap="round" />
      <path d="M12.5 12l6 6" strokeLinecap="round" />
      <path d="M15 9.5l6 6" strokeLinecap="round" />
    </>
  ),
  cama: (
    <>
      <path d="M2 19V5M22 19v-6a2.5 2.5 0 0 0-2.5-2.5H10V16" />
      <path d="M2 16h20M6 10.5V8a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 12 8v2.5" />
    </>
  ),
  casaLimpa: <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  lista: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  calendario: (
    <>
      <rect x="3" y="4.5" width="18" height="17" rx="2" />
      <path d="M16 2.5v4M8 2.5v4M3 10h18" />
    </>
  ),
  cartao: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 10h19M6.5 15h4" />
    </>
  ),
  coracao: <path d="M12 20.5s-7.5-4.5-9.5-9.2A5.2 5.2 0 0 1 12 6.3a5.2 5.2 0 0 1 9.5 5c-2 4.7-9.5 9.2-9.5 9.2z" />,
  estrela: <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2-4.5-4.4 6.2-.9z" />,
  utilizador: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
    </>
  ),
  sair: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  maleta: (
    <>
      <rect x="2.5" y="7" width="19" height="13" rx="2" />
      <path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2" />
    </>
  ),
  euro: <path d="M17.5 6.5a7 7 0 1 0 0 11M4.5 10h10M4.5 14h10" />,
  mensagem: <path d="M21 14.5a2 2 0 0 1-2 2H8l-4.5 4V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />,
  sino: (
    <>
      <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8 2.5 8h-17s2.5-1.5 2.5-8" />
      <path d="M10.3 20.5a2 2 0 0 0 3.4 0" />
    </>
  ),
  utilizadores: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M1.5 21c0-3.8 3.3-6 7.5-6s7.5 2.2 7.5 6M16 4.2a4 4 0 0 1 0 7.6M22.5 21c0-2.8-1.6-4.6-4-5.3" />
    </>
  ),
  grafico: <path d="M3 3v18h18M7 14l4-4 4 4 5-6" />,
  etiqueta: (
    <>
      <path d="M20.5 13.4l-7.1 7.1a2 2 0 0 1-2.8 0L3 12.5V3h9.5l8 8a2 2 0 0 1 0 2.4z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
    </>
  ),
  definicoes: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.8M12 18.7v2.8M2.5 12h2.8M18.7 12h2.8M5.3 5.3l2 2M16.7 16.7l2 2M5.3 18.7l2-2M16.7 7.3l2-2" />
    </>
  ),
  ficheiro: (
    <>
      <path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5z" />
      <path d="M14 2.5v6h6M8 13h8M8 17h8" />
    </>
  ),
  painel: (
    <>
      <rect x="3" y="3" width="7.5" height="8.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="5" rx="1.5" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.5" />
      <rect x="3" y="14.5" width="7.5" height="6.5" rx="1.5" />
    </>
  ),
  seta: <path d="M5 12h14M13 6l6 6-6 6" />,
  setaCima: <path d="M12 19V5M5 12l7-7 7 7" />,
  setaEsquerda: <path d="M15 5l-7 7 7 7" />,
  setaDireita: <path d="M9 5l7 7-7 7" />,
  chevronBaixo: <path d="M6 9l6 6 6-6" />,
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </>
  ),
  telefone: <path d="M21 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  localizacao: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5L20 7" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};

export type IconeNome = keyof typeof caminhos;

export default function Icone({
  nome,
  size = 24,
  className,
  traco = 2,
}: {
  nome: IconeNome;
  size?: number;
  className?: string;
  traco?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {caminhos[nome]}
    </svg>
  );
}
