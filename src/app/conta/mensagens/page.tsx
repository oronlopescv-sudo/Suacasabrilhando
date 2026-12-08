"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuCliente } from "@/components/menus";
import { Btn, Cartao, ExigeSessao, inputClasse, Vazio } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function MensagensCliente() {
  const { sessao, estado, enviarMensagem } = useStore();
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const minhas = estado.mensagens.filter((m) => m.de === "cliente" || m.para === "cliente");

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return setErro("Escreva uma mensagem antes de enviar.");
    enviarMensagem(texto.trim(), "admin");
    setTexto("");
    setErro(null);
  };

  return (
    <PanelShell tema="cliente" titulo="Mensagens" iconeTitulo="mensagem" menu={menuCliente.map((m) => ({ ...m, ativo: m.href === "/conta/mensagens" }))}>
      {!sessao || sessao.role !== "cliente" ? <ExigeSessao papel="o cliente" voltar="/conta/mensagens" /> : (
        <Cartao titulo="Conversa com a administração">
          <div className="mb-4 max-h-[360px] space-y-3 overflow-y-auto">
            {minhas.length === 0 ? <Vazio>Ainda não há mensagens. Escreva a primeira em baixo.</Vazio> : minhas.map((m) => (
              <div key={m.id} className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${m.de === "cliente" ? "ml-auto bg-azul text-white" : "bg-fundo text-marinho"}`}>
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
