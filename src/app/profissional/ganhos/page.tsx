"use client";

import PanelShell from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Btn, Cartao, ExigeSessao, Tabela, Td, Vazio } from "@/components/ui";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

export default function Ganhos() {
  const { sessao, estado } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const concluidas = estado.reservas.filter((r) => r.profissionalId === eu?.id && r.estado === "concluido");
  const total = concluidas.reduce((s, r) => s + (r.precoCent - r.comissaoCent), 0);
  const nome = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;

  const exportarCsv = () => {
    const linhas = [["Data", "Serviço", "Valor bruto", "Comissão", "Líquido"].join(";")];
    concluidas.forEach((r) => linhas.push([r.data, nome(r.servico), (r.precoCent / 100).toFixed(2), (r.comissaoCent / 100).toFixed(2), ((r.precoCent - r.comissaoCent) / 100).toFixed(2)].join(";")));
    const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ganhos.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PanelShell tema="profissional" titulo="Ganhos" iconeTitulo="euro" menu={menuProfissional.map((m) => ({ ...m, ativo: m.href === "/profissional/ganhos" }))}>
      {!sessao || sessao.role !== "profissional" ? <ExigeSessao papel="a profissional" voltar="/profissional/ganhos" /> : (
        <div className="space-y-5">
          <Cartao titulo="Total recebido (líquido)" acao={<Btn tipo="secundario" onClick={exportarCsv} disabled={concluidas.length === 0}>Exportar CSV</Btn>}>
            <p className="text-3xl font-extrabold text-marinho">{formatarEuros(total)}</p>
            <p className="mt-1 text-xs text-[#5b6b7d]">Valor após a comissão da plataforma.</p>
          </Cartao>
          <Cartao titulo="Serviços concluídos">
            {concluidas.length === 0 ? <Vazio>Ainda não tem serviços concluídos.</Vazio> : (
              <Tabela cabecalhos={["Data", "Serviço", "Bruto", "Comissão", "Líquido"]}>
                {concluidas.map((r) => (
                  <tr key={r.id}>
                    <Td>{formatarData(r.data)}</Td>
                    <Td>{nome(r.servico)}</Td>
                    <Td>{formatarEuros(r.precoCent)}</Td>
                    <Td>{formatarEuros(r.comissaoCent)}</Td>
                    <Td className="font-bold">{formatarEuros(r.precoCent - r.comissaoCent)}</Td>
                  </tr>
                ))}
              </Tabela>
            )}
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
