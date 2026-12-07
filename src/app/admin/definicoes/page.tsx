"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, inputClasse } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function AdminDefinicoes() {
  const { estado, definirComissao, reiniciarDemo } = useStore();
  const [comissao, setComissao] = useState(String(estado.comissaoPercent));
  const [msg, setMsg] = useState<string | null>(null);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(comissao);
    if (!(n >= 0 && n <= 50)) return setMsg("A comissão deve estar entre 0% e 50%.");
    definirComissao(n);
    setMsg("Comissão guardada.");
  };

  return (
    <PanelShell tema="admin" titulo="Definições" iconeTitulo="definicoes" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/definicoes" }))}>
      <div className="grid gap-5 lg:grid-cols-2">
        <Cartao titulo="Comissão da plataforma">
          {msg && <div className="mb-4"><Aviso tipo={msg.startsWith("Comissão") ? "sucesso" : "erro"}>{msg}</Aviso></div>}
          <form onSubmit={guardar} className="flex flex-col gap-4">
            <Campo rotulo="Comissão (%)" ajuda="Aplicada a cada reserva confirmada. Entre 0% e 50%."><input className={inputClasse} type="number" min={0} max={50} value={comissao} onChange={(e) => setComissao(e.target.value)} /></Campo>
            <Btn type="submit" className="self-start">Guardar comissão</Btn>
          </form>
        </Cartao>
        <Cartao titulo="Dados de demonstração">
          <p className="mb-4 text-sm text-[#5b6b7d]">Repõe reservas, contas e pagamentos de exemplo guardados neste navegador.</p>
          <Btn tipo="perigo" onClick={() => { if (window.confirm("Repor todos os dados de demonstração?")) reiniciarDemo(); }}>Repor dados de demonstração</Btn>
        </Cartao>
      </div>
    </PanelShell>
  );
}
