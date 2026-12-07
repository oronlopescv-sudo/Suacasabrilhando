import Link from "next/link";
import PanelShell, { type MenuItem } from "@/components/PanelShell";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "⌂", ativo: true },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "≣" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "♥" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "▤" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "★" },
  { href: "/conta/perfil", label: "Perfil", icone: "◉" },
];

const pedidos = [
  { servico: "Limpeza doméstica", data: "06/12/2026 • 14:00", estado: "Concluído", cor: "bg-[#dcfce7] text-[#15803d]" },
  { servico: "Limpeza profunda", data: "01/12/2026 • 09:00", estado: "Em andamento", cor: "bg-[#fef3c7] text-[#b45309]" },
  { servico: "Limpeza escritório", data: "25/11/2026 • 10:00", estado: "Agendado", cor: "bg-[#dbeafe] text-[#1d4ed8]" },
];

export default function PainelCliente() {
  return (
    <PanelShell tema="cliente" titulo="Painel do Cliente" nomeUtilizador="Orson Lopes" papel="Cliente" menu={menu}>
      <section className="mb-4 flex items-center justify-between overflow-hidden rounded-xl bg-gradient-to-r from-[#dbeefc] to-[#f4fbff] p-5">
        <div>
          <h2 className="text-xl font-extrabold text-marinho">Olá, Orson Lopes!</h2>
          <p className="text-sm">Bem-vindo à sua área pessoal.</p>
        </div>
        <div className="hidden h-20 w-56 rounded-lg bg-gradient-to-br from-[#cfe6fb] to-[#9fd0f5] text-xs text-marinho md:flex md:items-center md:justify-center">
          [Foto: sala luminosa]
        </div>
      </section>

      <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi cor="bg-azul" icone="▦" titulo="Meus Pedidos" valor="3" />
        <Kpi cor="bg-verde" icone="€" titulo="Total Pago" valor="245 €" />
        <Kpi cor="bg-[#f59e0b]" icone="★" titulo="Avaliação" valor="5.0 ★" />
        <Kpi cor="bg-roxo" icone="♥" titulo="Favoritos" valor="2" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1.5fr]">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-marinho">Fazer um novo pedido</h3>
          <div className="mb-3 flex items-center justify-between text-center text-[11px] text-[#5b6b7d]">
            <Passo icone="⌂" texto="Serviço" />
            <span>→</span>
            <Passo icone="▦" texto="Data" />
            <span>→</span>
            <Passo icone="▭" texto="Pagamento" />
          </div>
          <Link href="/conta/novo-pedido" className="block rounded-lg bg-azul py-2.5 text-center text-sm font-semibold text-white hover:bg-[#127bc4]">
            Pedir Serviço Agora
          </Link>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-marinho">Meus últimos pedidos</h3>
            <Link href="/conta/pedidos" className="text-xs font-semibold text-azul">Ver todos →</Link>
          </div>
          {pedidos.map((p) => (
            <div key={p.servico + p.data} className="grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[#f0f5fb] py-2 text-xs last:border-0">
              <div className="h-12 w-16 rounded-lg bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe]" aria-hidden="true" />
              <div>
                <b className="block">{p.servico}</b>
                <small className="text-[#5b6b7d]">{p.data}</small>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.cor}`}>{p.estado}</span>
              <Link href="/conta/pedidos" className="rounded bg-azul px-3 py-1.5 text-[11px] font-semibold text-white">Ver detalhes</Link>
            </div>
          ))}
        </div>
      </section>
    </PanelShell>
  );
}

function Kpi({ cor, icone, titulo, valor }: { cor: string; icone: string; titulo: string; valor: string }) {
  return (
    <div className={`${cor} rounded-xl p-4 text-center text-white shadow-md`}>
      <div className="text-2xl" aria-hidden="true">{icone}</div>
      <p className="mt-1 text-xs font-semibold">{titulo}</p>
      <p className="text-xl font-extrabold">{valor}</p>
    </div>
  );
}

function Passo({ icone, texto }: { icone: string; texto: string }) {
  return (
    <div>
      <div className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-azul text-white" aria-hidden="true">{icone}</div>
      {texto}
    </div>
  );
}
