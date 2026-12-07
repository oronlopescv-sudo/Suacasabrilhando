"use client";

import { useEffect, useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, ExigeSessao, inputClasse } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function PerfilProfissional() {
  const { sessao, estado, atualizarPerfil } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (sessao) { setNome(sessao.nome); setTelefone(sessao.telefone); }
  }, [sessao]);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 2) return setMsg("Indique o nome completo.");
    atualizarPerfil(nome.trim(), telefone.trim());
    setMsg("Perfil guardado.");
  };

  return (
    <PanelShell tema="profissional" titulo="Meu Perfil" iconeTitulo="utilizador" menu={menuProfissional.map((m) => ({ ...m, ativo: m.href === "/profissional/perfil" }))}>
      {!sessao || sessao.role !== "profissional" ? <ExigeSessao papel="a profissional" voltar="/profissional/perfil" /> : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Cartao titulo="Dados pessoais">
            {msg && <div className="mb-4"><Aviso tipo={msg.startsWith("Perfil") ? "sucesso" : "erro"}>{msg}</Aviso></div>}
            <form onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Nome completo"><input className={inputClasse} value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
              <Campo rotulo="Telefone"><input className={inputClasse} value={telefone} onChange={(e) => setTelefone(e.target.value)} /></Campo>
              <Campo rotulo="Email"><input className={inputClasse} value={sessao.email} disabled /></Campo>
              <Campo rotulo="Zona de trabalho"><input className={inputClasse} value={eu?.zona ?? ""} disabled /></Campo>
              <div className="sm:col-span-2"><Btn type="submit">Guardar alterações</Btn></div>
            </form>
          </Cartao>
          <Cartao titulo="Estado da conta">
            <p className="text-sm text-[#5b6b7d]">Estado atual: <strong className="text-marinho">{eu ? (eu.estado === "aprovada" ? "Aprovada" : eu.estado === "em_analise" ? "Em análise" : eu.estado) : "—"}</strong></p>
            <p className="mt-2 text-sm text-[#5b6b7d]">Avaliação média: <strong className="text-marinho">{eu?.avaliacao ? `${eu.avaliacao} ★` : "—"}</strong></p>
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
