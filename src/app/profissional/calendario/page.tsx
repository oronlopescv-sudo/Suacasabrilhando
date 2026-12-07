"use client";

import PanelShell from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Badge, Cartao, ExigeSessao, Vazio } from "@/components/ui";
import { formatarData, useStore } from "@/lib/store";

export default function Calendario() {
  const { sessao, estado } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const meus = estado.reservas
    .filter((r) => r.profissionalId === eu?.id && r.estado !== "concluido" && r.estado !== "cancelado")
    .sort((a, b) => `${a.data}${a.hora}`.localeCompare(`${b.data}${b.hora}`));
  const nome = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;

  return (
    <PanelShell tema="profissional" titulo="Calendário" iconeTitulo="calendario" menu={menuProfissional.map((m) => ({ ...m, ativo: m.href === "/profissional/calendario" }))}>
      {!sessao || sessao.role !== "profissional" ? <ExigeSessao papel="a profissional" voltar="/profissional/calendario" /> : (
        <Cartao titulo="Próximos agendamentos">
          {meus.length === 0 ? <Vazio>Não tem agendamentos ativos.</Vazio> : (
            <ul>
              {meus.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0f5fb] py-3 last:border-0">
                  <div>
                    <p className="font-bold text-marinho">{formatarData(r.data)} • {r.hora}</p>
                    <p className="text-xs text-[#5b6b7d]">{nome(r.servico)} • {r.morada}</p>
                  </div>
                  <Badge estado={r.estado} />
                </li>
              ))}
            </ul>
          )}
        </Cartao>
      )}
    </PanelShell>
  );
}
