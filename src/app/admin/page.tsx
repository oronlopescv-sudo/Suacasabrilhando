"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Badge, Btn, Cartao, Tabela, Td } from "@/components/ui";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

const gerir = [
  { href: "/admin/reservas", titulo: "Reservas", texto: "Atribuir empregadas e acompanhar estados" },
  { href: "/admin/profissionais", titulo: "Empregadas", texto: "Aprovar, suspender ou recusar contas" },
  { href: "/admin/servicos", titulo: "Serviços", texto: "Preços, duração e opções" },
  { href: "/admin/pagamentos", titulo: "Pagamentos", texto: "Pagamentos e reembolsos" },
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
        <Kpi titulo="Reservas" valor={String(estado.reservas.length)} />
        <Kpi titulo="Receita" valor={formatarEuros(receita)} />
        <Kpi titulo="Comissões" valor={formatarEuros(comissoes)} />
        <Kpi titulo="Empregadas aprovadas" valor={String(estado.profissionais.filter((p) => p.estado === "aprovada").length)} />
      </section>

      <Cartao titulo="Reservas recentes" acao={<Btn tipo="texto" href="/admin/reservas">Ver todas →</Btn>}>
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
            <h3 className="font-bold text-marinho">{g.titulo}</h3>
            <p className="text-sm text-[#5b6b7d]">{g.texto}</p>
            <Btn tipo="secundario" href={g.href} className="mt-auto self-start">Gerir</Btn>
          </Cartao>
        ))}
      </section>
    </PanelShell>
  );
}

function Kpi({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-xs text-[#5b6b7d]">{titulo}</p>
      <p className="mt-1 text-xl font-extrabold text-marinho">{valor}</p>
    </div>
  );
}
