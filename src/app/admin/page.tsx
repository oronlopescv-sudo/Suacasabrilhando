"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Badge, Btn, Cartao, Tabela, Td, Vazio } from "@/components/ui";
import Icone, { type IconeNome } from "@/components/Icones";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

const gerir = [
  { href: "/admin/reservas", titulo: "Reservas", texto: "Atribuir empregadas e acompanhar estados", cor: "bg-azul", icone: "calendario" as IconeNome },
  { href: "/admin/profissionais", titulo: "Empregadas", texto: "Aprovar, suspender ou recusar contas", cor: "bg-verde", icone: "maleta" as IconeNome },
  { href: "/admin/pagamentos", titulo: "Pagamentos", texto: "Pagamentos e reembolsos", cor: "bg-[#f59e0b]", icone: "cartao" as IconeNome },
  { href: "/admin/servicos", titulo: "Serviços", texto: "Preços, duração e opções", cor: "bg-roxo", icone: "vassoura" as IconeNome },
];

export default function AdminDashboard() {
  const { estado } = useStore();
  const pagos = estado.pagamentos.filter((p) => p.estado === "pago");
  const receita = pagos.reduce((s, p) => s + p.bruto, 0);
  const comissoes = pagos.reduce((s, p) => s + p.comissao, 0);
  const recentes = [...estado.reservas].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm)).slice(0, 6);
  const nome = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;
  const nomeCliente = (email: string) => estado.utilizadores.find((u) => u.email === email)?.nome ?? email;

  return (
    <PanelShell tema="admin" titulo="Dashboard" iconeTitulo="grafico" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin" }))}>
      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi cor="bg-azul" icone="calendario" titulo="Pedidos" valor={String(estado.reservas.length)} />
        <Kpi cor="bg-verde" icone="maleta" titulo="Empregadas aprovadas" valor={String(estado.profissionais.filter((p) => p.estado === "aprovada").length)} />
        <Kpi cor="bg-[#f59e0b]" icone="euro" titulo="Receita total" valor={formatarEuros(receita)} />
        <Kpi cor="bg-roxo" icone="etiqueta" titulo="Comissões" valor={formatarEuros(comissoes)} />
      </section>

      <Cartao titulo="Evolução dos pedidos">
        <EvolucaoReservas reservas={estado.reservas} />
      </Cartao>

      <Cartao titulo="Reservas recentes" acao={<Btn tipo="texto" href="/admin/reservas">Ver todas →</Btn>} className="mt-5">
        <Tabela cabecalhos={["Cliente", "Serviço", "Data", "Estado"]}>
          {recentes.map((r) => (
            <tr key={r.id}>
              <Td>{nomeCliente(r.clienteEmail)}</Td>
              <Td>{nome(r.servico)}</Td>
              <Td>{formatarData(r.data)} • {r.hora}</Td>
              <Td><Badge estado={r.estado} /></Td>
            </tr>
          ))}
        </Tabela>
      </Cartao>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {gerir.map((g) => (
          <Cartao key={g.href} className="flex flex-col gap-2">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${g.cor}`}>
              <Icone nome={g.icone} size={22} />
            </div>
            <h3 className="font-bold text-marinho">{g.titulo}</h3>
            <p className="text-sm text-[#5b6b7d]">{g.texto}</p>
            <Btn tipo="secundario" href={g.href} className="mt-auto self-start">Gerir</Btn>
          </Cartao>
        ))}
      </section>
    </PanelShell>
  );
}

function Kpi({ cor, icone, titulo, valor }: { cor: string; icone: IconeNome; titulo: string; valor: string }) {
  return (
    <div className={`${cor} rounded-2xl p-4 text-center text-white shadow-md`}>
      <Icone nome={icone} size={26} className="mx-auto" />
      <p className="mt-1 text-xs font-semibold">{titulo}</p>
      <p className="text-xl font-extrabold">{valor}</p>
    </div>
  );
}

// Contagem de pedidos por mês nos últimos 6 meses (dados reais das reservas).
function EvolucaoReservas({ reservas }: { reservas: { criadaEm: string }[] }) {
  const meses: { rotulo: string; n: number }[] = [];
  const hoje = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const rotulo = d.toLocaleDateString("pt-PT", { month: "short" });
    meses.push({ rotulo, n: reservas.filter((r) => { const c = new Date(r.criadaEm); return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth(); }).length });
  }
  const total = meses.reduce((s, m) => s + m.n, 0);
  if (total === 0) return <Vazio>Sem pedidos ainda — o gráfico aparece com os primeiros pedidos reais.</Vazio>;
  const max = Math.max(...meses.map((m) => m.n));
  const W = 560, H = 150, P = 28;
  const passo = (W - P * 2) / Math.max(meses.length - 1, 1);
  const pontos = meses.map((m, i) => ({ x: P + i * passo, y: H - 24 - Math.round(((m.n / Math.max(max, 1)) * (H - 60))) }));
  const linha = pontos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  return (
    <figure className="overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Pedidos por mês nos últimos ${meses.length} meses: ${meses.map((m) => `${m.rotulo} ${m.n}`).join(", ")}`}>
        {[0.5, 1].map((f) => <line key={f} x1={P} x2={W - P} y1={(H - 24) * f} y2={(H - 24) * f} stroke="#eef3f9" strokeWidth="1" />)}
        <path d={linha} fill="none" stroke="#168DE2" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {pontos.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#168DE2" stroke="#ffffff" strokeWidth="2" />
            <title>{`${meses[i].rotulo}: ${meses[i].n} pedido(s)`}</title>
          </g>
        ))}
        {pontos.map((p, i) => <text key={i} x={p.x} y={H - 6} textAnchor="middle" fontSize="11" fill="#5b6b7d">{meses[i].rotulo}</text>)}
        <text x={W - P} y={pontos[pontos.length - 1].y - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#123B67">{`${meses[meses.length - 1].n}`}</text>
      </svg>
      <figcaption className="sr-only">Pedidos por mês nos últimos {meses.length} meses.</figcaption>
    </figure>
  );
}
