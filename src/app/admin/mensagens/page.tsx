"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao, ExigeSessao, inputClasse, Vazio } from "@/components/ui";
import { useStore, type Role } from "@/lib/store";

// Mensagens do lado da administração: vê as conversas e responde a clientes
// ou profissionais (o destino selecionável).
export default function MensagensAdmin() {
  const { sessao, estado, enviarMensagem } = useStore();
  const [texto, setTexto] = useState("");
  const [para, setPara] = useState<Role>("cliente");
  const [erro, setErro] = useState<string | null>(null);
  const visiveis = estado.mensagens.filter((m) => m.de === para || m.para === para);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return setErro("Escreva uma mensagem antes de enviar.");
    enviarMensagem(texto.trim(), para);
    setTexto("");
    setErro(null);
  };

  return (
    <PanelShell tema="admin" titulo="Mensagens" iconeTitulo="mensagem" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/mensagens" }))}>
      {!sessao || sessao.role !== "admin" ? <ExigeSessao papel="a administração" voltar="/admin/mensagens" /> : (
        <Cartao titulo={`Conversa (${para === "cliente" ? "clientes" : "profissionais"})`}>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-marinho">Responder a:</span>
            <select className={`${inputClasse} max-w-[220px]`} value={para} onChange={(e) => setPara(e.target.value as Role)}>
              <option value="cliente">Clientes</option>
              <option value="profissional">Profissionais</option>
            </select>
          </div>
          <div className="mb-4 max-h-[360px] space-y-3 overflow-y-auto">
            {visiveis.length === 0 ? <Vazio>Sem mensagens neste destino, por enquanto.</Vazio> : visiveis.map((m) => (
              <div key={m.id} className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${m.de === "admin" ? "ml-auto bg-azul text-white" : "bg-fundo text-marinho"}`}>
                {m.texto}
                <p className="mt-1 text-[10px] opacity-70">{m.de === "admin" ? "Administração" : m.de} · {new Date(m.quando).toLocaleString("pt-PT")}</p>
              </div>
            ))}
          </div>
          <form onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
            <input className={inputClasse} placeholder={`Mensagem para ${para === "cliente" ? "os clientes" : "as profissionais"}…`} value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Btn type="submit">Enviar</Btn>
          </form>
          {erro && <p className="mt-2 text-sm text-[#b42318]">{erro}</p>}
        </Cartao>
      )}
    </PanelShell>
  );
}
