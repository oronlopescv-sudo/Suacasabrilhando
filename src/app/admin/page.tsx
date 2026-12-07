import PanelShell, { type MenuItem } from "@/components/PanelShell";

const menu: MenuItem[] = [
  { href: "/admin", label: "Dashboard", icone: "⌂", ativo: true },
  { href: "/admin/clientes", label: "Clientes", icone: "◉" },
  { href: "/admin/profissionais", label: "Profissionais", icone: "◉" },
  { href: "/admin/servicos", label: "Serviços", icone: "▤" },
  { href: "/admin/reservas", label: "Reservas", icone: "▦" },
  { href: "/admin/pagamentos", label: "Pagamentos", icone: "▭" },
  { href: "/admin/promocoes", label: "Promoções", icone: "%" },
  { href: "/admin/relatorios", label: "Relatórios", icone: "▥" },
  { href: "/admin/definicoes", label: "Definições", icone: "⚙" },
];

const reservas = [
  { cliente: "Orson Lopes", servico: "Limpeza Casa", data: "07/12/2026", estado: "Confirmado", cor: "bg-[#dcfce7] text-[#15803d]" },
  { cliente: "Ana Silva", servico: "Limpeza Escritório", data: "07/12/2026", estado: "Pendente", cor: "bg-[#fef3c7] text-[#b45309]" },
  { cliente: "Carlos Mendes", servico: "Limpeza Profunda", data: "08/12/2026", estado: "Confirmado", cor: "bg-[#dcfce7] text-[#15803d]" },
  { cliente: "Maria Pereira", servico: "Alojamento Local", data: "08/12/2026", estado: "Agendado", cor: "bg-[#dbeafe] text-[#1d4ed8]" },
];

const meses = [
  [6, 105], [60, 95], [110, 75], [160, 72], [210, 58], [290, 30],
] as const;

export default function PainelAdmin() {
  return (
    <PanelShell tema="admin" titulo="Painel de Administração" nomeUtilizador="Administração" papel="Proprietária" menu={menu}>
      <section className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiAdmin cor="bg-azul" icone="◉" titulo="Clientes" valor="2.540" var="+12%" />
        <KpiAdmin cor="bg-verde" icone="◉" titulo="Profissionais" valor="320" var="+8%" />
        <KpiAdmin cor="bg-roxo" icone="▦" titulo="Pedidos" valor="1.260" var="+15%" />
        <KpiAdmin cor="bg-[#f97316]" icone="€" titulo="Receita Total" valor="48.750 €" var="+18%" />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-x-auto rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-marinho">Reservas Recentes</h3>
            <a href="/admin/reservas" className="text-xs font-semibold text-azul">Ver todas →</a>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="text-[#5b6b7d]">
              <tr className="border-b border-[#e3ecf7]">
                <th className="py-1.5 font-semibold">Cliente</th>
                <th className="font-semibold">Serviço</th>
                <th className="font-semibold">Data</th>
                <th className="font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((r) => (
                <tr key={r.cliente} className="border-b border-[#f0f5fb]">
                  <td className="py-2">{r.cliente}</td>
                  <td>{r.servico}</td>
                  <td>{r.data}</td>
                  <td><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.cor}`}>{r.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-marinho">Evolução dos Pedidos</h3>
            <span className="rounded border border-[#e3ecf7] px-2 py-0.5 text-[11px] text-[#5b6b7d]">Últimos 6 meses ▾</span>
          </div>
          <svg viewBox="0 0 300 150" className="h-36 w-full" role="img" aria-label="Gráfico de linha: evolução dos pedidos nos últimos 6 meses">
            {[10, 60, 110].map((y) => (
              <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="#e3ecf7" />
            ))}
            <polyline fill="none" stroke="#168DE2" strokeWidth="2.5" points={meses.map(([x, y]) => `${x},${y}`).join(" ")} />
            {meses.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="3.5" fill="#168DE2" />
            ))}
          </svg>
          <div className="mt-1 flex justify-between text-[10px] text-[#5b6b7d]">
            <span>Jul</span><span>Ago</span><span>Set</span><span>Out</span><span>Nov</span><span>Dez</span>
          </div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Acao cor="bg-verde" icone="◉" titulo="Gerir Clientes" sub="Adicionar / Editar" />
        <Acao cor="bg-roxo" icone="◉" titulo="Gerir Profissionais" sub="Aprovar Inscrições" />
        <Acao cor="bg-[#f97316]" icone="▭" titulo="Gerir Pagamentos" sub="Ver Transações" />
        <Acao cor="bg-azul" icone="⌂" titulo="Criar Promoção" sub="Descontos Especiais" />
      </section>
    </PanelShell>
  );
}

function KpiAdmin({ cor, icone, titulo, valor, var: variacao }: { cor: string; icone: string; titulo: string; valor: string; var: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
      <div className={`${cor} flex h-10 w-10 items-center justify-center rounded-lg text-white`} aria-hidden="true">{icone}</div>
      <div>
        <p className="text-[11px] text-[#5b6b7d]">{titulo}</p>
        <p className="text-lg font-bold">{valor}</p>
        <p className="text-[11px] font-semibold text-verde">↑ {variacao}</p>
      </div>
    </div>
  );
}

function Acao({ cor, icone, titulo, sub }: { cor: string; icone: string; titulo: string; sub: string }) {
  return (
    <a href="#" className={`${cor} flex items-center gap-3 rounded-xl p-4 text-white shadow-md`}>
      <span className="text-xl" aria-hidden="true">{icone}</span>
      <div>
        <b className="block text-sm">{titulo}</b>
        <small className="text-[11px] opacity-90">{sub}</small>
      </div>
    </a>
  );
}
