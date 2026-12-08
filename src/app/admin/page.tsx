"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Badge, Btn, Cartao, Tabela, Td, Vazio } from "@/components/ui";
import Icone, { type IconeNome } from "@/components/Icones";
import Link from "next/link";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

const atalhos = [
  { href: "/admin/clientes", titulo: "Gerir Clientes", texto: "Adicionar / editar", cor: "bg-azul" },
  { href: "/admin/profissionais", titulo: "Gerir Empregadas", texto: "Aprovar inscrições", cor: "bg-verde" },
  { href: "/admin/pagamentos", titulo: "Gerir Pagamentos", texto: "Ver transações", cor: "bg-[#f59e0b]" },
  { href: "/admin/promocoes", titulo: "Criar Promoção", texto: "Descontos especiais", cor: "bg-roxo" },
];

export default function AdminDashboard() {
  const { estado } = useStore();
  const pagos = estado.pagamentos.filter((p) => p.estado === "pago");
  const receita = pagos.reduce((s, p) => s + p.bruto, 0);
  const recentes = [...estado.reservas].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm)).slice(0, 6);
  const nome = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;
  const nomeCliente = (email: string) => estado.utilizadores.find((u) => u.email === email)?.nome ?? email;

  return (
    <PanelShell tema="admin" titulo="Painel de Administração" iconeTitulo="grafico" avatar="/imagens/avatar-admin-mockup.jpg" linhaExtra={<span className="text-xs font-semibold">Administração</span>} menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin" }))}>
      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi cor="bg-azul" icone="utilizadores" titulo="Clientes" valor={String(estado.utilizadores.filter((u) => u.role === "cliente").length)} />
        <Kpi cor="bg-verde" icone="maleta" titulo="Empregadas" valor={String(estado.profissionais.filter((p) => p.estado === "aprovada").length)} />
        <Kpi cor="bg-roxo" icone="calendario" titulo="Pedidos" valor={String(estado.reservas.length)} />
        <Kpi cor="bg-[#f59e0b]" icone="euro" titulo="Receita total" valor={formatarEuros(receita)} />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <Cartao titulo="Reservas recentes" acao={<Btn tipo="texto" href="/admin/reservas">Ver todas →</Btn>}>
          {recentes.length === 0 ? <Vazio>Sem reservas por agora.</Vazio> : (
            <Tabela cabecalhos={["Cliente", "Serviço", "Data", "Estado"]}>
              {recentes.map((r) => (
                <tr key={r.id}>
                  <Td>{nomeCliente(r.clienteEmail)}</Td>
                  <Td className="hidden md:table-cell">{nome(r.servico)}</Td>
                  <Td className="whitespace-nowrap">{formatarData(r.data)} · {r.hora}</Td>
                  <Td><Badge estado={r.estado} /></Td>
                </tr>
              ))}
            </Tabela>
          )}
        </Cartao>

        <Cartao titulo="Evolução dos pedidos">
          <EvolucaoReservas reservas={estado.reservas} />
        </Cartao>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {atalhos.map((g) => (
          <Link key={g.href} href={g.href} className={`flex flex-col items-start gap-1 rounded-2xl p-4 text-white shadow-md transition hover:opacity-95 ${g.cor}`}>
            <span className="text-[15px] font-extrabold leading-tight">{g.titulo}</span>
            <span className="text-xs font-medium opacity-90">{g.texto}</span>
          </Link>
        ))}
      </section>
    </PanelShell>
  );
}

// KPI do mockup: cartão branco com quadrado de cor à esquerda e número grande.
function Kpi({ cor, icone, titulo, valor }: { cor: string; icone: IconeNome; titulo: string; valor: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-md">
      <div className={`${cor} flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white`}>
        <Icone nome={icone} size={22} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-[#5b6b7d]">{titulo}</p>
        <p className="text-xl font-extrabold text-marinho">{valor}</p>
      </div>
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
  const W = 560, H = 150, P = 26;
  const passo = (W - P * 2) / Math.max(meses.length - 1, 1);
  const pontos = meses.map((m, i) => ({ x: P + i * passo, y: H - 24 - Math.round(((m.n / Math.max(max, 1)) * (H - 60))) }));
  const linha = pontos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${linha} L${pontos[pontos.length - 1].x},${H - 24} L${pontos[0].x},${H - 24} Z`;
  const rotuloCima = meses.map((m, i) => `${meses[i].rotulo} ${m.n}`).join(" · ");
  return (
    <figure className="overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Pedidos por mês nos últimos ${meses.length} meses: ${rotuloCima}`}>
        {[0.5, 1].map((f) => <line key={f} x1={P} x2={W - P} y1={(H - 24) * f} y2={(H - 24) * f} stroke="#eef3f9" strokeWidth="1" />)}
        <path d={area} fill="#168DE2" opacity="0.12" />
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
