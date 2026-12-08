"use client";

import { useEffect, useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuProfissional } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, ExigeSessao, inputClasse } from "@/components/ui";
import { PROF_ESTADO_LABEL, useStore } from "@/lib/store";

export default function PerfilProfissional() {
  const { sessao, estado, atualizarPerfil } = useStore();
  const eu = estado.profissionais.find((p) => p.id === sessao?.workerId);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [zona, setZona] = useState("");
  const [apresentacao, setApresentacao] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);

  useEffect(() => {
    if (sessao) { setNome(sessao.nome); setTelefone(sessao.telefone); setZona(eu?.zona ?? ""); setApresentacao(eu?.apresentacao ?? ""); }
    // só ao entrar; os campos ficam ao comando da profissional depois disso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessao]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 2) return setMsg("Indique o nome completo.");
    setAGuardar(true);
    const ok = await atualizarPerfil(nome.trim(), telefone.trim(), { zona: zona.trim(), apresentacao: apresentacao.trim() });
    setAGuardar(false);
    setMsg(ok ? "Perfil guardado." : "Não foi possível guardar — tente de novo.");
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
              <Campo rotulo="Zona de trabalho"><input className={inputClasse} value={zona} onChange={(e) => setZona(e.target.value)} /></Campo>
              <Campo rotulo="Breve apresentação" ajuda="Experiência e serviços — 20+ carateres">
                <textarea className={inputClasse} rows={4} value={apresentacao} onChange={(e) => setApresentacao(e.target.value)} />
              </Campo>
              <div className="sm:col-span-2"><Btn type="submit" disabled={aGuardar}>{aGuardar ? "A guardar…" : "Guardar alterações"}</Btn></div>
            </form>
          </Cartao>
          <Cartao titulo="Estado da conta">
            <p className="text-sm text-[#5b6b7d]">Estado atual: <strong className="text-marinho">{eu ? PROF_ESTADO_LABEL[eu.estado] : "—"}</strong></p>
            <p className="mt-2 text-sm text-[#5b6b7d]">Avaliação média: <strong className="text-marinho">{eu?.avaliacao ? `${eu.avaliacao} ★` : "—"}</strong></p>
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
