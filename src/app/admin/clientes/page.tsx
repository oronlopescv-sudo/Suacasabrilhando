"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Cartao, Tabela, Td, Vazio } from "@/components/ui";
import { formatarEuros, useStore } from "@/lib/store";

export default function AdminClientes() {
  const { estado } = useStore();
  const clientes = estado.utilizadores.filter((u) => u.role === "cliente");
  return (
    <PanelShell tema="admin" titulo="Clientes" iconeTitulo="utilizadores" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/clientes" }))}>
      <Cartao titulo={`Clientes (${clientes.length})`}>
        {clientes.length === 0 ? <Vazio>Ainda não há clientes registados.</Vazio> : (
          <Tabela cabecalhos={["Nome", "Email", "Telefone", "Reservas", "Total gasto"]}>
            {clientes.map((c) => {
              const rs = estado.reservas.filter((r) => r.clienteEmail === c.email);
              const gasto = rs.filter((r) => r.estado === "concluido").reduce((s, r) => s + r.precoCent, 0);
              return (
                <tr key={c.email}>
                  <Td className="font-semibold">{c.nome}</Td>
                  <Td>{c.email}</Td>
                  <Td>{c.telefone}</Td>
                  <Td>{rs.length}</Td>
                  <Td>{formatarEuros(gasto)}</Td>
                </tr>
              );
            })}
          </Tabela>
        )}
      </Cartao>
    </PanelShell>
  );
}
