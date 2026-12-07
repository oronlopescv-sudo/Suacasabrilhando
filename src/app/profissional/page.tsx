"use client";

import Image from "next/image";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Badge, Btn, Cartao, Vazio } from "@/components/ui";
import Icone, { type IconeNome } from "@/components/Icones";
import { formatarData, formatarEuros, PROF_ESTADO_LABEL, useStore, type Reserva } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/profissional", label: "Painel Principal", icone: "casa", ativo: true },
  { href: "/profissional/servicos", label: "Meus Serviços", icone: "lista" },
  { href: "/profissional/perfil", label: "Meu Perfil", icone: "utilizador" },
  { href: "/profissional/ganhos", label: "Ganhos", icone: "euro" },
  { href: "/profissional/calendario", label: "Calendário", icone: "calendario" },
  { href: "/profissional/mensagens", label: "Mensagens", icone: "mensagem" },
];

export default function PainelProfissional() {
  const { sessao, estado, pronto } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const meus = estado.reservas.filter((r) => r.profissionalId === eu?.id);
  const concluidas = meus.filter((r) => r.estado === "concluido");
  const ganhos = concluidas.reduce((s, r) => s + (r.precoCent - r.comissaoCent), 0);
  const proximos = meus.filter((r) => ["aceite", "confirmado", "em_execucao"].includes(r.estado)).slice(0, 3);
  const nomeServico = (r: Reserva) => estado.servicos.find((s) => s.slug === r.servico)?.nome ?? r.servico;

  return (
    <PanelShell tema="profissional" titulo="Painel da Empregada" iconeTitulo="painel" menu={menu} avatar="/imagens/avatar-profissional-mockup.jpg" linhaExtra={eu && <p className="mt-1 text-sm">★ {eu.avaliacao || "—"}</p>}>
      {pronto && eu && eu.estado !== "aprovada" && (
        <div className="mb-5"><Aviso>A sua conta está «{PROF_ESTADO_LABEL[eu.estado]}». Só pode aceitar serviços depois de aprovada pela administração.</Aviso></div>
      )}

      <section className="mb-5 flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-[#6d4ddf] to-[#4f46e5] p-6 text-white">
        <div>
          <h2 className="text-2xl font-extrabold">Olá, {sessao?.nome}!</h2>
          <p className="text-sm text-[#e6e1ff]">Aqui pode gerir os seus serviços<br />e acompanhar os seus ganhos.</p>
        </div>
        <Image src="/imagens/banner-material-limpeza-mockup.jpg" alt="" width={200} height={90} className="hidden h-[90px] w-[200px] rounded-xl object-cover md:block" />
      </section>

      <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi cor="bg-azul" icone="lista" titulo="Serviços" valor={String(meus.length)} />
        <Kpi cor="bg-verde" icone="euro" titulo="Ganhos Totais" valor={formatarEuros(ganhos)} />
        <Kpi cor="bg-amarelo text-marinho" icone="estrela" titulo="Avaliação Média" valor={eu?.avaliacao ? `${eu.avaliacao} ★` : "—"} />
      </section>

      <Cartao titulo="Próximos serviços" acao={<Btn tipo="texto" href="/profissional/servicos">Ver todos →</Btn>}>
        {proximos.length === 0 ? <Vazio>Não tem serviços aceites de momento. Veja os serviços disponíveis.</Vazio> : (
          <ul>
            {proximos.map((r) => (
              <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-[#f0f5fb] py-3 last:border-0">
                <div>
                  <p className="font-bold text-marinho">{nomeServico(r)}</p>
                  <p className="text-xs text-[#5b6b7d]">{formatarData(r.data)} • {r.hora}</p>
                  <div className="mt-1"><Badge estado={r.estado} /></div>
                </div>
                <Btn tipo="secundario" href="/profissional/servicos">Detalhes</Btn>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </PanelShell>
  );
}

function Kpi({ cor, icone, titulo, valor }: { cor: string; icone: IconeNome; titulo: string; valor: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className={`${cor} flex h-10 w-10 items-center justify-center rounded-lg text-white`}>
        <Icone nome={icone} size={20} />
      </div>
      <div>
        <p className="text-xs text-[#5b6b7d]">{titulo}</p>
        <p className="text-lg font-bold">{valor}</p>
      </div>
    </div>
  );
}

