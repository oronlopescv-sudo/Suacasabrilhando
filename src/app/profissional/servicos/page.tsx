"use client";

import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Badge, Btn, Cartao, ExigeSessao, Vazio } from "@/components/ui";
import { formatarData, formatarEuros, PROF_ESTADO_LABEL, useStore, type Reserva } from "@/lib/store";
import { useState } from "react";

const menu: MenuItem[] = [
  { href: "/profissional", label: "Painel Principal", icone: "casa" },
  { href: "/profissional/servicos", label: "Meus Serviços", icone: "lista", ativo: true },
  { href: "/profissional/perfil", label: "Meu Perfil", icone: "utilizador" },
  { href: "/profissional/ganhos", label: "Ganhos", icone: "euro" },
  { href: "/profissional/calendario", label: "Calendário", icone: "calendario" },
  { href: "/profissional/mensagens", label: "Mensagens", icone: "mensagem" },
];

export default function Servicos() {
  const { sessao, estado, aceitarReserva, recusarReserva, libertarReserva, mudarEstado } = useStore();
  const [msg, setMsg] = useState<{ tipo: "info" | "erro" | "sucesso"; texto: string } | null>(null);
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const aprovada = eu?.estado === "aprovada";
  const nome = (r: Reserva) => estado.servicos.find((s) => s.slug === r.servico)?.nome ?? r.servico;
  const remuneracao = (r: Reserva) => r.precoCent - r.comissaoCent;

  const disponiveis = estado.reservas.filter((r) => r.estado === "por_atribuir" && !r.recusadasPor.includes(eu?.id ?? ""));
  const meus = estado.reservas.filter((r) => r.profissionalId === eu?.id);

  const aceitar = async (id: string) => { const ok = await aceitarReserva(id); setMsg(ok ? { tipo: "sucesso", texto: "Serviço aceite. Os dados do cliente já estão visíveis." } : { tipo: "erro", texto: "Não foi possível aceitar este serviço." }); };
  const iniciar = async (r: Reserva) => { const ok = await mudarEstado(r.id, "em_execucao", sessao?.email ?? ""); setMsg(ok ? { tipo: "sucesso", texto: "Serviço iniciado." } : { tipo: "erro", texto: "O serviço só pode ser iniciado depois de confirmado pela administração." }); };
  const concluir = async (r: Reserva) => { const ok = await mudarEstado(r.id, "concluido", sessao?.email ?? ""); setMsg(ok ? { tipo: "sucesso", texto: "Serviço concluído. O cliente pode agora avaliar." } : { tipo: "erro", texto: "Não foi possível concluir." }); };

  const linhaDados = (r: Reserva) => (
    <p className="mt-1 text-xs text-[#5b6b7d]">{formatarData(r.data)} • {r.hora} • {r.morada} • {r.tipoImovel}, {r.area} m²{r.instrucoes ? ` • ${r.instrucoes}` : ""}</p>
  );

  return (
    <PanelShell tema="profissional" titulo="Meus Serviços" iconeTitulo="lista" menu={menu}>
      {!sessao || sessao.role !== "profissional" ? (
        <ExigeSessao papel="a profissional" voltar="/profissional/servicos" />
      ) : (
        <div className="space-y-5">
          {!aprovada && <Aviso>Conta «{PROF_ESTADO_LABEL[eu?.estado ?? "em_analise"]}». Pode ver os serviços, mas só pode aceitar depois da aprovação.</Aviso>}
          {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}

          <Cartao titulo="Serviços disponíveis">
            {disponiveis.length === 0 ? <Vazio>Não há serviços disponíveis de momento.</Vazio> : (
              <ul className="space-y-3">
                {disponiveis.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3ecf7] p-4">
                    <div>
                      <p className="font-bold text-marinho">{nome(r)}</p>
                      <p className="text-xs text-[#5b6b7d]">{formatarData(r.data)} • {r.hora} • Remuneração prevista {formatarEuros(remuneracao(r))}</p>
                      <p className="mt-1 text-xs text-[#5b6b7d]">Morada e instruções ficam visíveis após aceitar.</p>
                    </div>
                    <div className="flex gap-2">
                      <Btn tipo="sucesso" onClick={() => aceitar(r.id)} disabled={!aprovada}>Aceitar trabalho</Btn>
                      <Btn tipo="secundario" onClick={() => recusarReserva(r.id)}>Recusar</Btn>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>

          <Cartao titulo="Os meus serviços">
            {meus.length === 0 ? <Vazio>Ainda não aceitou nenhum serviço.</Vazio> : (
              <ul className="space-y-3">
                {meus.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3ecf7] p-4">
                    <div>
                      <p className="font-bold text-marinho">{nome(r)}</p>
                      {linhaDados(r)}
                      <div className="mt-2"><Badge estado={r.estado} /></div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {r.estado === "aceite" && <Btn tipo="perigo" onClick={async () => { setMsg({ tipo: "info", texto: (await libertarReserva(r.id)) ? "Serviço libertado. Volta a estar disponível." : "Não foi possível libertar." }); }}>Libertar</Btn>}
                      {r.estado === "confirmado" && <Btn onClick={() => iniciar(r)}>Iniciar serviço</Btn>}
                      {r.estado === "em_execucao" && <Btn tipo="sucesso" onClick={() => concluir(r)}>Concluir serviço</Btn>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
