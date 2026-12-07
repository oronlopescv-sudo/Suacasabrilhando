"use client";

import SiteHeader from "@/components/SiteHeader";
import { Btn, Cartao, Tabela, Td } from "@/components/ui";
import { formatarEuros, useStore } from "@/lib/store";

export default function Precos() {
  const { estado } = useStore();
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#f2f8ff] px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-2 text-3xl font-extrabold text-marinho">Preços</h1>
          <p className="mb-6 text-sm text-[#5b6b7d]">Valores do catálogo, geridos pela administração no painel. O preço final é calculado antes do pagamento, com base na dimensão do imóvel e nas opções escolhidas.</p>
          <Cartao>
            <Tabela cabecalhos={["Serviço", "Preço base", "Duração", ""]}>
              {estado.servicos.filter((s) => s.ativo).map((s) => (
                <tr key={s.slug}>
                  <Td className="font-semibold">{s.nome}</Td>
                  <Td>{formatarEuros(s.precoBase)}</Td>
                  <Td>{s.duracaoH} h</Td>
                  <Td className="text-right"><Btn href={`/servicos`} tipo="secundario">Ver serviço</Btn></Td>
                </tr>
              ))}
            </Tabela>
          </Cartao>
        </div>
      </main>
    </>
  );
}
