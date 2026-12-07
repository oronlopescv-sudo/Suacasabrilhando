"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao, Tabela, Td, Vazio } from "@/components/ui";
import { formatarEuros, formatarData, useStore } from "@/lib/store";

export default function AdminPagamentos() {
  const { estado, reembolsar } = useStore();
  const lista = [...estado.pagamentos].sort((a, b) => b.data.localeCompare(a.data));
  return (
    <PanelShell tema="admin" titulo="Pagamentos" iconeTitulo="cartao" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/pagamentos" }))}>
      <Cartao titulo="Pagamentos (modo de teste)">
        {lista.length === 0 ? <Vazio>Ainda não há pagamentos.</Vazio> : (
          <Tabela cabecalhos={["Data", "Reserva", "Bruto", "Taxas", "Comissão", "Líquido", "Estado", ""]}>
            {lista.map((p) => (
              <tr key={p.id}>
                <Td>{formatarData(p.data)}</Td>
                <Td>{p.reservaId}</Td>
                <Td>{formatarEuros(p.bruto)}</Td>
                <Td>{formatarEuros(p.taxas)}</Td>
                <Td>{formatarEuros(p.comissao)}</Td>
                <Td className="font-bold">{formatarEuros(p.liquido)}</Td>
                <Td>{p.estado === "pago" ? "Pago" : "Reembolsado"}</Td>
                <Td>{p.estado === "pago" && <Btn tipo="secundario" onClick={() => reembolsar(p.id)}>Reembolsar</Btn>}</Td>
              </tr>
            ))}
          </Tabela>
        )}
      </Cartao>
    </PanelShell>
  );
}
