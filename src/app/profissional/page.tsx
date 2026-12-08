"use client";

import Image from "next/image";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Aviso, Badge, Btn, Cartao, Vazio } from "@/components/ui";
import Icone, { type IconeNome } from "@/components/Icones";
import { formatarData, formatarEuros, PROF_ESTADO_LABEL, useStore, type Reserva } from "@/lib/store";

const menu: MenuItem[] = menuProfissional.map((m) => ({ ...m, ativo: m.href === "/profissional" }));

export default function PainelProfissional() {
  const { sessao, estado, pronto } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const meus = estado.reservas.filter((r) => r.profissionalId === eu?.id);
  const concluidas = meus.filter((r) => r.estado === "concluido");
  const ganhos = concluidas.reduce((s, r) => s + (r.precoCent - r.comissaoCent), 0);
  const proximos = meus.filter((r) => ["aceite", "confirmado", "em_execucao"].includes(r.estado)).slice(0, 3);
  const nomeServico = (r: Reserva) => estado.servicos.find((s) => s.slug === r.servico)?.nome ?? r.servico;

  return (
    <PanelShell tema="profissional" titulo="Painel da Empregada" iconeTitulo="utilizador" menu={menu} avatar="/imagens/avatar-profissional-mockup.jpg" linhaExtra={eu && <p className="mt-1 text-sm">★ {eu.avaliacao || "—"}</p>}>
      {pronto && eu && eu.estado !== "aprovada" && (
        <div className="mb-5"><Aviso>A sua conta está «{PROF_ESTADO_LABEL[eu.estado]}». Só pode aceitar serviços depois de aprovada pela administração.</Aviso></div>
      )}

      <section className="mb-5 flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-[#8f7cf7] to-[#a99af9] p-6 text-white">
        <div>
          <h2 className="text-2xl font-extrabold">Olá, {sessao?.nome}!</h2>
          <p className="text-sm text-[#e6e1ff]">Aqui pode gerir os seus serviços<br />e acompanhar os seus ganhos.</p>
        </div>
        <Image src="/imagens/banner-material-limpeza-mockup.jpg" alt="" width={200} height={90} className="hidden h-[90px] w-[200px] rounded-xl object-cover md:block" />
      </section>

      <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi tinta="text-azul" base="bg-[#e3efff]" icone="maleta" titulo="Serviços" valor={String(meus.length)} />
        <Kpi tinta="text-[#1fa957]" base="bg-[#e2f9ec]" icone="euro" titulo="Ganhos Totais" valor={formatarEuros(ganhos)} />
        <Kpi tinta="text-[#f59e0b]" base="bg-[#fff4d6]" icone="estrela" titulo="Avaliação Média" valor={eu?.avaliacao ? `${eu.avaliacao} ★` : "—"} />
      </section>

      <Cartao titulo="Meus Serviços" acao={<Btn tipo="texto" href="/profissional/servicos">Ver todos →</Btn>}>
        {proximos.length === 0 ? <Vazio>Não tem serviços aceites de momento. Veja os serviços disponíveis.</Vazio> : (
          <ul>
            {proximos.map((r) => (
              <li key={r.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-[#f0f5fb] py-3 last:border-0">
                <Image src={miniatura(r.servico, estado.servicos)} alt="" width={80} height={56} className="hidden h-14 w-20 rounded-lg object-cover sm:block" />
                <div className="min-w-0">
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

// Miniatura por categoria do serviço (as mesmas fotos que o sítio público mostra).
function miniatura(slug: string, servicos: { slug: string; categoria: string }[]): string {
  const cat = servicos.find((s) => s.slug === slug)?.categoria;
  const mapa: Record<string, string> = {
    empresarial: "/imagens/banner-sala-cliente-mockup.jpg",
    profunda: "/imagens/banner-material-limpeza-mockup.jpg",
    alojamento: "/imagens/hero-mulher-limpeza-mockup.jpg",
  };
  return mapa[cat ?? ""] ?? "/imagens/banner-sala-cliente-mockup.jpg";
}

function Kpi({ tinta, base, icone, titulo, valor }: { tinta: string; base: string; icone: IconeNome; titulo: string; valor: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className={`${base} flex h-12 w-12 shrink-0 items-center justify-center rounded-full`}>
        <Icone nome={icone} size={22} className={tinta} />
      </div>
      <div>
        <p className="text-xs text-[#5b6b7d]">{titulo}</p>
        <p className="text-lg font-bold">{valor}</p>
      </div>
    </div>
  );
}

