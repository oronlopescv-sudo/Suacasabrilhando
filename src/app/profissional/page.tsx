import PanelShell, { type MenuItem } from "@/components/PanelShell";

const menu: MenuItem[] = [
  { href: "/profissional", label: "Painel Principal", icone: "⌂", ativo: true },
  { href: "/profissional/servicos", label: "Meus Serviços", icone: "▤" },
  { href: "/profissional/perfil", label: "Meu Perfil", icone: "◉" },
  { href: "/profissional/ganhos", label: "Ganhos", icone: "€" },
  { href: "/profissional/calendario", label: "Calendário", icone: "▦" },
  { href: "/profissional/mensagens", label: "Mensagens", icone: "✉" },
];

const servicos = [
  { servico: "Limpeza doméstica", data: "Hoje • 14:00", estado: "Confirmado", cor: "bg-[#dcfce7] text-[#15803d]" },
  { servico: "Limpeza profunda", data: "07/12/2026 • 09:00", estado: "Pendente", cor: "bg-[#fef3c7] text-[#b45309]" },
];

export default function PainelProfissional() {
  return (
    <PanelShell tema="profissional" titulo="Painel da Profissional" nomeUtilizador="Maria Santos" papel="Profissional • ★ 4.8" menu={menu}>
      <section className="mb-4 flex items-center justify-between overflow-hidden rounded-xl bg-gradient-to-r from-[#6d4ddf] to-[#4f46e5] p-5 text-white">
        <div>
          <h2 className="text-xl font-extrabold">Olá, Maria Santos!</h2>
          <p className="text-sm text-[#e6e1ff]">Aqui pode gerir os seus serviços<br />e acompanhar os seus ganhos.</p>
        </div>
        <div className="hidden h-24 w-52 rounded-lg bg-white/20 text-xs md:flex md:items-center md:justify-center">[Foto: material de limpeza]</div>
      </section>

      <section className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi cor="bg-azul" icone="▤" titulo="Serviços" valor="5" />
        <Kpi cor="bg-verde" icone="€" titulo="Ganhos Totais" valor="720 €" />
        <Kpi cor="bg-amarelo text-marinho" icone="★" titulo="Avaliação Média" valor="4.8 ★" />
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold text-marinho">Meus Serviços</h3>
          <a href="/profissional/servicos" className="text-xs font-semibold text-azul">Ver todos →</a>
        </div>
        {servicos.map((s) => (
          <div key={s.servico} className="grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[#f0f5fb] py-2 text-xs last:border-0">
            <div className="h-12 w-16 rounded-lg bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe]" aria-hidden="true" />
            <div>
              <b className="block">{s.servico}</b>
              <small className="text-[#5b6b7d]">{s.data}</small>
              <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.cor}`}>{s.estado}</span>
            </div>
            <button type="button" className="rounded bg-azul px-3 py-1.5 text-[11px] font-semibold text-white">Detalhes</button>
            <button type="button" className="rounded border border-[#e11d48] bg-white px-3 py-1.5 text-[11px] text-[#e11d48]">Cancelar</button>
          </div>
        ))}
      </section>
    </PanelShell>
  );
}

function Kpi({ cor, icone, titulo, valor }: { cor: string; icone: string; titulo: string; valor: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
      <div className={`${cor} flex h-9 w-9 items-center justify-center rounded-lg text-white`} aria-hidden="true">{icone}</div>
      <div>
        <p className="text-[11px] text-[#5b6b7d]">{titulo}</p>
        <p className="text-base font-bold">{valor}</p>
      </div>
    </div>
  );
}
