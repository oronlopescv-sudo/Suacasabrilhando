"use client";

import { useEffect, useState } from "react";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Btn, Campo, Cartao, ExigeSessao, inputClasse } from "@/components/ui";
import { useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador", ativo: true },
];

export default function Perfil() {
  const { sessao, atualizarPerfil } = useStore();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (sessao) {
      setNome(sessao.nome);
      setTelefone(sessao.telefone);
    }
  }, [sessao]);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 2) return setOk(false);
    atualizarPerfil(nome.trim(), telefone.trim());
    setOk(true);
  };

  return (
    <PanelShell tema="cliente" titulo="Perfil" iconeTitulo="utilizador" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/perfil" />
      ) : (
        <Cartao titulo="Dados pessoais">
          <form onSubmit={guardar} className="grid max-w-xl gap-4">
            <Campo rotulo="Nome completo">
              <input className={inputClasse} value={nome} onChange={(e) => { setNome(e.target.value); setOk(false); }} />
            </Campo>
            <Campo rotulo="Email" ajuda="O email não pode ser alterado.">
              <input className={inputClasse} value={sessao.email} readOnly disabled />
            </Campo>
            <Campo rotulo="Telefone">
              <input className={inputClasse} value={telefone} onChange={(e) => { setTelefone(e.target.value); setOk(false); }} />
            </Campo>
            {ok && <Aviso tipo="sucesso">Dados guardados.</Aviso>}
            <div><Btn type="submit">Guardar alterações</Btn></div>
          </form>
        </Cartao>
      )}
    </PanelShell>
  );
}
