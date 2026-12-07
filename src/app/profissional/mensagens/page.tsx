"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Btn, Cartao, ExigeSessao, inputClasse, Vazio } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Mensagens() {
  const { sessao, estado, enviarMensagem } = useStore();
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const minhas = estado.mensagens.filter((m) => m.de === "profissional" || m.para === "profissional");

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return setErro("Escreva uma mensagem antes de enviar.");
    enviarMensagem(texto.trim(), "admin");
    setTexto("");
    setErro(null);
  };

  return (
    <PanelShell tema="profissional" titulo="Mensagens" iconeTitulo="mensagem" menu={menuProfissional.map((m) => ({ ...m, ativo: m.href === "/profissional/mensagens" }))}>
      {!sessao || sessao.role !== "profissional" ? <ExigeSessao papel="a profissional" voltar="/profissional/mensagens" /> : (
        <Cartao titulo="Conversa com a administração">
          <div className="mb-4 max-h-[360px] space-y-3 overflow-y-auto">
            {minhas.length === 0 ? <Vazio>Ainda não há mensagens.</Vazio> : minhas.map((m) => (
              <div key={m.id} className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${m.de === "profissional" ? "ml-auto bg-azul text-white" : "bg-fundo text-marinho"}`}>
                {m.texto}
                <p className="mt-1 text-[10px] opacity-70">{new Date(m.quando).toLocaleString("pt-PT")}</p>
              </div>
            ))}
          </div>
          <form onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
            <input className={inputClasse} placeholder="Escreva a sua mensagem…" value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Btn type="submit">Enviar</Btn>
          </form>
          {erro && <p className="mt-2 text-sm text-[#b42318]">{erro}</p>}
        </Cartao>
      )}
    </PanelShell>
  );
}
