"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao, Tabela, Td, Vazio } from "@/components/ui";
import { PROF_ESTADO_LABEL, useStore, type EstadoProfissional } from "@/lib/store";

const acoes: { estado: EstadoProfissional; rotulo: string; tipo: "sucesso" | "perigo" | "secundario" }[] = [
  { estado: "aprovada", rotulo: "Aprovar", tipo: "sucesso" },
  { estado: "suspensa", rotulo: "Suspender", tipo: "secundario" },
  { estado: "recusada", rotulo: "Recusar", tipo: "perigo" },
];

export default function AdminProfissionais() {
  const { estado, alterarProfissional } = useStore();
  const porAnalisar = estado.profissionais.filter((p) => p.estado === "em_analise");

  return (
    <PanelShell tema="admin" titulo="Empregadas" iconeTitulo="maleta" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/profissionais" }))}>
      <div className="space-y-5">
        <Cartao titulo={`Candidaturas por analisar (${porAnalisar.length})`}>
          {porAnalisar.length === 0 ? (
            <Vazio>Sem candidaturas à espera. As novas candidaturas de /tornar-se-profissional aparecem aqui.</Vazio>
          ) : (
            <div className="space-y-4">
              {porAnalisar.map((p) => (
                <div key={p.id} className="rounded-xl bg-fundo p-4">
                  <p className="font-bold text-marinho">{p.nome} · {p.zona}</p>
                  <p className="mt-0.5 text-sm text-[#5b6b7d]">{p.email}{p.telefone ? ` · ${p.telefone}` : ""}</p>
                  {p.apresentacao && <p className="mt-2 text-sm text-[#3d5168]">{p.apresentacao}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Btn tipo="sucesso" onClick={() => alterarProfissional(p.id, "aprovada")}>Aprovar</Btn>
                    <Btn tipo="perigo" onClick={() => alterarProfissional(p.id, "recusada")}>Recusar</Btn>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Cartao>

        <Cartao titulo="Todas as empregadas">
          <Tabela cabecalhos={["Nome", "Zona", "Contacto", "Avaliação", "Estado", "Ações"]}>
            {estado.profissionais.map((p) => (
              <tr key={p.id}>
                <Td className="font-semibold">{p.nome}</Td>
                <Td>{p.zona}</Td>
                <Td>{p.telefone}</Td>
                <Td>{p.avaliacao ? `${p.avaliacao} ★` : "—"}</Td>
                <Td>{PROF_ESTADO_LABEL[p.estado]}</Td>
                <Td>
                  <div className="flex gap-2">
                    {acoes.filter((a) => a.estado !== p.estado).map((a) => (
                      <Btn key={a.estado} tipo={a.tipo} onClick={() => alterarProfissional(p.id, a.estado)}>{a.rotulo}</Btn>
                    ))}
                  </div>
                </Td>
              </tr>
            ))}
          </Tabela>
        </Cartao>
      </div>
    </PanelShell>
  );
}
