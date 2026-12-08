"use client";

import Image from "next/image";
import Icone, { type IconeNome } from "@/components/Icones";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Badge, Btn, Cartao } from "@/components/ui";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa", ativo: true },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

export default function PainelCliente() {
  const { sessao, estado } = useStore();
  const minhas = estado.reservas.filter((r) => r.clienteEmail === sessao?.email);
  const ids = new Set(minhas.map((r) => r.id));
  const totalPago = estado.pagamentos.filter((p) => ids.has(p.reservaId) && p.estado === "pago").reduce((s, p) => s + p.bruto, 0);
  const avaliacoes = minhas.filter((r) => r.avaliacao).map((r) => r.avaliacao!.nota);
  const media = avaliacoes.length ? (avaliacoes.reduce((a, b) => a + b, 0) / avaliacoes.length).toFixed(1) : "—";
  const ativos = minhas.filter((r) => !["concluido", "cancelado", "recusado"].includes(r.estado));

  return (
    <PanelShell tema="cliente" titulo="Painel do Cliente" iconeTitulo="casa" menu={menu} avatar="/imagens/avatar-cliente-mockup.jpg" linhaExtra={<p className="mt-1 text-xs font-semibold text-[#4ade80]">● Online</p>}>
      <section className="mb-5 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#dbeefc] to-[#f4fbff] p-6">
        <Image src="/imagens/banner-sala-cliente-mockup.jpg" alt="" fill sizes="100vw" className="hidden object-cover object-right opacity-90 md:block" aria-hidden="true" />
        <div className="relative z-10 max-w-[62%]">
          <h2 className="text-2xl font-extrabold text-marinho">Olá, {sessao?.nome}!</h2>
          <p className="text-sm">Bem-vindo à sua área pessoal.</p>
        </div>
      </section>

      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi cor="bg-azul" icone="calendario" titulo="Meus Pedidos" valor={String(minhas.length)} />
        <Kpi cor="bg-verde" icone="euro" titulo="Total Pago" valor={formatarEuros(totalPago)} />
        <Kpi cor="bg-[#f59e0b]" icone="estrela" titulo="Avaliação" valor={media === "—" ? "—" : `${media} ★`} />
        <Kpi cor="bg-roxo" icone="coracao" titulo="Favoritos" valor={String(estado.favoritos.length)} />
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <Cartao titulo="Fazer um novo pedido">
          <div className="mb-5 flex items-start justify-between text-center text-xs text-[#3d5168]">
            <Passo icone="casa" texto="Serviço" />
            <span className="mt-4 text-azul">→</span>
            <Passo icone="calendario" texto="Data" />
            <span className="mt-4 text-azul">→</span>
            <Passo icone="cartao" texto="Pagamento" />
          </div>
          <Btn href="/conta/novo-pedido" className="w-full py-3">Pedir Serviço Agora</Btn>
        </Cartao>

        <Cartao titulo="Meus últimos pedidos" acao={<Btn tipo="texto" href="/conta/pedidos">Ver todos →</Btn>}>
          {minhas.length === 0 && <p className="text-sm text-[#5b6b7d]">Ainda não tem pedidos. Faça o primeiro pedido.</p>}
          <ul>
            {minhas.slice(0, 3).map((r) => (
              <li key={r.id} className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 border-b border-[#f0f5fb] py-3 last:border-0">
                <Image src={fotoCategoria(estado.servicos.find((s) => s.slug === r.servico)?.categoria)} alt="" width={56} height={56} className="hidden h-14 w-14 rounded-xl object-cover sm:block" />
                <div className="min-w-0">
                  <p className="truncate font-bold text-marinho">{estado.servicos.find((s) => s.slug === r.servico)?.nome}</p>
                  <p className="text-xs text-[#5b6b7d]">{formatarData(r.data)} • {r.hora}</p>
                </div>
                <Badge estado={r.estado} />
                <Btn tipo="texto" href={`/conta/pedidos?id=${r.id}`}>Ver detalhes</Btn>
              </li>
            ))}
          </ul>
          {ativos.length > 0 && <p className="mt-3 text-xs text-[#5b6b7d]">{ativos.length} pedido(s) em curso.</p>}
        </Cartao>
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

// Foto por categoria do serviço (as mesmas imagens que o sítio público mostra).
function fotoCategoria(cat: string | undefined): string {
  const mapa: Record<string, string> = {
    empresarial: "/imagens/banner-sala-cliente-mockup.jpg",
    profunda: "/imagens/banner-material-limpeza-mockup.jpg",
    alojamento: "/imagens/hero-mulher-limpeza-mockup.jpg",
  };
  return mapa[cat ?? ""] ?? "/imagens/banner-sala-cliente-mockup.jpg";
}

function Passo({ icone, texto }: { icone: IconeNome; texto: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-azul text-white">
        <Icone nome={icone} size={20} />
      </span>
      {texto}
    </div>
  );
}
