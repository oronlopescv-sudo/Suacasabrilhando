"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuCliente } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, ExigeSessao, inputClasse, Vazio } from "@/components/ui";
import { useStore } from "@/lib/store";

// Moradas guardadas: o wizard de pedido as aproveita (menu "Moradas" do PDF).
export default function Moradas() {
  const { sessao, estado, guardarMorada, apagarMorada } = useStore();
  const [titulo, setTitulo] = useState("");
  const [morada, setMorada] = useState("");
  const [tipoImovel, setTipoImovel] = useState("apartamento");
  const [area, setArea] = useState("");
  const [instrucoes, setInstrucoes] = useState("");
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [aGuardar, setAGuardar] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (titulo.trim().length < 2 || morada.trim().length < 5) {
      setMsg({ tipo: "erro", texto: "Dá um nome à morada e escreve a morada completa." });
      return;
    }
    setAGuardar(true);
    const ok = await guardarMorada({
      titulo: titulo.trim(),
      morada: morada.trim(),
      tipoImovel,
      area: area.trim() && Number(area) > 0 ? Number(area) : null,
      instrucoes: instrucoes.trim(),
    });
    setAGuardar(false);
    if (ok) {
      setMsg({ tipo: "ok", texto: "Morada guardada — já pode usá-la ao fazer um pedido." });
      setTitulo(""); setMorada(""); setArea(""); setInstrucoes("");
    } else {
      setMsg(null);
    }
  };

  return (
    <PanelShell tema="cliente" titulo="Moradas" iconeTitulo="localizacao" menu={menuCliente.map((m) => ({ ...m, ativo: m.href === "/conta/moradas" }))}>
      {!sessao || sessao.role !== "cliente" ? <ExigeSessao papel="o cliente" voltar="/conta/moradas" /> : (
        <div className="space-y-5">
          <Cartao titulo="As minhas moradas">
            {estado.moradas.length === 0 ? (
              <Vazio>Sem moradas guardadas. Guarda a tua morada habitual para pedir mais depressa.</Vazio>
            ) : (
              <div className="space-y-3">
                {estado.moradas.map((m) => (
                  <div key={m.id} className="rounded-xl bg-fundo p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-marinho">{m.titulo}</p>
                        <p className="text-sm text-[#3d5168]">{m.morada}</p>
                        <p className="mt-0.5 text-xs text-[#5b6b7d]">
                          {m.tipoImovel || "—"}{m.area ? ` · ${m.area} m²` : ""}{m.instrucoes ? ` · ${m.instrucoes}` : ""}
                        </p>
                      </div>
                      <Btn tipo="perigo" onClick={() => apagarMorada(m.id)}>Remover</Btn>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Cartao>

          <Cartao titulo="Guardar morada nova">
            {msg && <div className="mb-4"><Aviso tipo={msg.tipo === "ok" ? "sucesso" : "erro"}>{msg.texto}</Aviso></div>}
            <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Nome (ex.: Casa)"><input className={inputClasse} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></Campo>
              <Campo rotulo="Morada completa"><input className={inputClasse} value={morada} onChange={(e) => setMorada(e.target.value)} /></Campo>
              <Campo rotulo="Tipo de imóvel">
                <select className={inputClasse} value={tipoImovel} onChange={(e) => setTipoImovel(e.target.value)}>
                  <option value="apartamento">Apartamento</option>
                  <option value="casa">Casa</option>
                  <option value="escritorio">Escritório</option>
                  <option value="loja">Loja</option>
                </select>
              </Campo>
              <Campo rotulo="Área (m²)" ajuda="Só se quiser"><input className={inputClasse} value={area} onChange={(e) => setArea(e.target.value)} inputMode="numeric" /></Campo>
              <Campo rotulo="Instruções de acesso" ajuda="Portão, andar, código — só a profissional atribuída vê"><input className={inputClasse} value={instrucoes} onChange={(e) => setInstrucoes(e.target.value)} /></Campo>
              <div className="sm:col-span-2"><Btn type="submit" disabled={aGuardar}>{aGuardar ? "A guardar…" : "Guardar morada"}</Btn></div>
            </form>
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
