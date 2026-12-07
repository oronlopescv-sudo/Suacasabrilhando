"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, inputClasse, Tabela, Td, Vazio } from "@/components/ui";
import { formatarData, useStore } from "@/lib/store";

export default function AdminPromocoes() {
  const { estado, criarPromo, alternarPromo, removerPromo } = useStore();
  const [codigo, setCodigo] = useState("");
  const [percent, setPercent] = useState("10");
  const [validade, setValidade] = useState("");
  const [msg, setMsg] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);

  const criar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await criarPromo(codigo.trim().toUpperCase(), Number(percent), validade);
    setMsg(r.ok ? { tipo: "sucesso", texto: "Promoção criada." } : { tipo: "erro", texto: r.erro });
    if (r.ok) setCodigo("");
  };

  return (
    <PanelShell tema="admin" titulo="Promoções" iconeTitulo="etiqueta" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/promocoes" }))}>
      <div className="space-y-5">
        <Cartao titulo="Códigos promocionais">
          {estado.promos.length === 0 ? <Vazio>Não há códigos criados.</Vazio> : (
            <Tabela cabecalhos={["Código", "Desconto", "Validade", "Estado", ""]}>
              {estado.promos.map((p) => (
                <tr key={p.codigo}>
                  <Td className="font-bold">{p.codigo}</Td>
                  <Td>{p.percent}%</Td>
                  <Td>{formatarData(p.validade)}</Td>
                  <Td>{p.ativo ? "Ativo" : "Inativo"}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <Btn tipo="secundario" onClick={() => alternarPromo(p.codigo)}>{p.ativo ? "Desativar" : "Ativar"}</Btn>
                      <Btn tipo="perigo" onClick={() => removerPromo(p.codigo)}>Remover</Btn>
                    </div>
                  </Td>
                </tr>
              ))}
            </Tabela>
          )}
        </Cartao>
        <Cartao titulo="Nova promoção">
          {msg && <div className="mb-4"><Aviso tipo={msg.tipo === "sucesso" ? "sucesso" : "erro"}>{msg.texto}</Aviso></div>}
          <form onSubmit={criar} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Campo rotulo="Código"><input className={inputClasse} value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="EX: VERAO20" /></Campo>
            <Campo rotulo="Desconto (%)"><input className={inputClasse} type="number" min={1} max={90} value={percent} onChange={(e) => setPercent(e.target.value)} /></Campo>
            <Campo rotulo="Validade"><input className={inputClasse} type="date" value={validade} onChange={(e) => setValidade(e.target.value)} /></Campo>
            <div className="flex items-end"><Btn type="submit">Criar promoção</Btn></div>
          </form>
        </Cartao>
      </div>
    </PanelShell>
  );
}
