"use client";

import { useEffect, useRef, useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuCliente } from "@/components/menus";
import { Aviso, Btn, Cartao, ExigeSessao, useQuery } from "@/components/ui";
import { useStore } from "@/lib/store";

type Estado = { fase: "a_verificar" } | { fase: "ok"; id: string } | { fase: "erro"; texto: string };

export default function PagamentoConfirmar() {
  const { sessao, confirmarReserva } = useStore();
  const q = useQuery();
  const [estado, setEstado] = useState<Estado>({ fase: "a_verificar" });
  const feito = useRef(false);

  useEffect(() => {
    if (!q || feito.current || !sessao || sessao.role !== "cliente") return;
    const sessionId = q.get("session_id");
    if (!sessionId) {
      setEstado({ fase: "erro", texto: "Não recebemos a referência do pagamento." });
      return;
    }
    feito.current = true;
    (async () => {
      try {
        const res = await fetch(`/api/stripe/sessao?session_id=${encodeURIComponent(sessionId)}`);
        const dados = await res.json();
        if (!res.ok) return setEstado({ fase: "erro", texto: dados.erro ?? "Não foi possível confirmar o pagamento." });
        if (!dados.paga) return setEstado({ fase: "erro", texto: "O pagamento ainda não foi concluído. Se foi cobrado, contacte-nos com a referência." });
        const m = dados.metadata as Record<string, string>;
        const r = await confirmarReserva(
          {
            servico: m.servico,
            opcoes: m.opcoes ? m.opcoes.split(",").filter(Boolean) : [],
            data: m.data,
            hora: m.hora,
            morada: m.morada,
            tipoImovel: m.tipoImovel,
            area: Number(m.area),
            instrucoes: m.instrucoes ?? "",
          },
          m.promo ?? "",
          dados.id,
        );
        if (!r.ok) return setEstado({ fase: "erro", texto: `${r.erro} O pagamento foi recebido; contacte-nos para reembolso ou reagendamento.` });
        setEstado({ fase: "ok", id: r.id });
      } catch {
        setEstado({ fase: "erro", texto: "Falha de ligação ao confirmar o pagamento." });
      }
    })();
  }, [q, sessao, confirmarReserva]);

  return (
    <PanelShell tema="cliente" titulo="Confirmação de pagamento" iconeTitulo="cartao" menu={menuCliente}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/novo-pedido" />
      ) : (
        <Cartao>
          {estado.fase === "a_verificar" && <p className="text-sm text-[#5b6b7d]">A confirmar o pagamento com o Stripe…</p>}
          {estado.fase === "ok" && (
            <div className="space-y-4">
              <Aviso tipo="sucesso">Pagamento recebido. A reserva <strong>{estado.id}</strong> foi criada e está por atribuir a uma profissional.</Aviso>
              <Btn href={`/conta/pedidos?id=${estado.id}`}>Ver reserva</Btn>
            </div>
          )}
          {estado.fase === "erro" && (
            <div className="space-y-4">
              <Aviso tipo="erro">{estado.texto}</Aviso>
              <Btn tipo="secundario" href="/conta/pedidos">Ver os meus pedidos</Btn>
            </div>
          )}
        </Cartao>
      )}
    </PanelShell>
  );
}
