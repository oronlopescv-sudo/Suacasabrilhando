"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao, Tabela, Td } from "@/components/ui";
import { PROF_ESTADO_LABEL, useStore, type EstadoProfissional } from "@/lib/store";

const acoes: { estado: EstadoProfissional; rotulo: string; tipo: "sucesso" | "perigo" | "secundario" }[] = [
  { estado: "aprovada", rotulo: "Aprovar", tipo: "sucesso" },
  { estado: "suspensa", rotulo: "Suspender", tipo: "secundario" },
  { estado: "recusada", rotulo: "Recusar", tipo: "perigo" },
];

export default function AdminProfissionais() {
  const { estado, alterarProfissional } = useStore();
  return (
    <PanelShell tema="admin" titulo="Empregadas" iconeTitulo="maleta" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/profissionais" }))}>
      <Cartao titulo="Empregadas">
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
    </PanelShell>
  );
}
