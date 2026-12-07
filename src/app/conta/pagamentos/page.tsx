"use client";

import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Btn, Cartao, ExigeSessao, Tabela, Td, Vazio } from "@/components/ui";
import { formatarData, formatarEuros, useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao", ativo: true },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

export default function Pagamentos() {
  const { sessao, estado } = useStore();
  const minhas = new Set(estado.reservas.filter((r) => r.clienteEmail === sessao?.email).map((r) => r.id));
  const pags = estado.pagamentos.filter((p) => minhas.has(p.reservaId));
  const total = pags.filter((p) => p.estado === "pago").reduce((s, p) => s + p.bruto, 0);

  return (
    <PanelShell tema="cliente" titulo="Pagamentos" iconeTitulo="cartao" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/pagamentos" />
      ) : (
        <Cartao titulo={`Total pago: ${formatarEuros(total)}`}>
          {pags.length === 0 ? (
            <Vazio>Ainda não há pagamentos.</Vazio>
          ) : (
            <Tabela cabecalhos={["Data", "Reserva", "Valor", "Estado", ""]}>
              {pags.map((p) => (
                <tr key={p.id}>
                  <Td>{formatarData(p.data)}</Td>
                  <Td className="font-mono text-xs">{p.reservaId}</Td>
                  <Td>{formatarEuros(p.bruto)}</Td>
                  <Td>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.estado === "pago" ? "bg-[#d9f7e5] text-[#14803f]" : "bg-[#fde2e2] text-[#b42318]"}`}>
                      {p.estado === "pago" ? "Pago" : "Reembolsado"}
                    </span>
                  </Td>
                  <Td className="text-right"><Btn tipo="texto" href={`/conta/pedidos?id=${p.reservaId}`}>Ver pedido</Btn></Td>
                </tr>
              ))}
            </Tabela>
          )}
          <p className="mt-4 text-xs text-[#5b6b7d]">Pagamentos de teste. Os valores de taxas e comissão são simulados e não são cobrados.</p>
        </Cartao>
      )}
    </PanelShell>
  );
}
