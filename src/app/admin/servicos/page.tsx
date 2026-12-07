"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, inputClasse, Tabela, Td } from "@/components/ui";
import { formatarEuros, useStore } from "@/lib/store";

export default function AdminServicos() {
  const { estado, guardarServico, adicionarServico } = useStore();
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [duracao, setDuracao] = useState("2");
  const [categoria, setCategoria] = useState("domestica");
  const [msg, setMsg] = useState<string | null>(null);

  const novo = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Number(preco.replace(",", "."));
    if (nome.trim().length < 3 || !(p > 0) || !(Number(duracao) > 0)) return setMsg("Preencha nome, preço e duração válidos.");
    adicionarServico(nome.trim(), p, Number(duracao), categoria);
    setNome(""); setPreco(""); setMsg("Serviço criado.");
  };

  return (
    <PanelShell tema="admin" titulo="Serviços" iconeTitulo="lista" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/servicos" }))}>
      <div className="space-y-5">
        <Cartao titulo="Serviços">
          <Tabela cabecalhos={["Serviço", "Categoria", "Preço base", "Duração (h)", "Ativo", ""]}>
            {estado.servicos.map((s) => (
              <tr key={s.slug}>
                <Td className="font-semibold">{s.nome}</Td>
                <Td>{s.categoria}</Td>
                <Td>{formatarEuros(s.precoBase)}</Td>
                <Td>{s.duracaoH}</Td>
                <Td>{s.ativo ? "Sim" : "Não"}</Td>
                <Td>
                  <div className="flex gap-2">
                    <Btn tipo="secundario" onClick={() => guardarServico(s.slug, { precoBase: Math.round(s.precoBase * 1.05) })}>+5% preço</Btn>
                    <Btn tipo={s.ativo ? "perigo" : "sucesso"} onClick={() => guardarServico(s.slug, { ativo: !s.ativo })}>{s.ativo ? "Desativar" : "Ativar"}</Btn>
                  </div>
                </Td>
              </tr>
            ))}
          </Tabela>
        </Cartao>
        <Cartao titulo="Novo serviço">
          {msg && <div className="mb-4"><Aviso tipo={msg.startsWith("Serviço") ? "sucesso" : "erro"}>{msg}</Aviso></div>}
          <form onSubmit={novo} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Campo rotulo="Nome"><input className={inputClasse} value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
            <Campo rotulo="Preço base (€)"><input className={inputClasse} value={preco} onChange={(e) => setPreco(e.target.value)} /></Campo>
            <Campo rotulo="Duração (h)"><input className={inputClasse} value={duracao} onChange={(e) => setDuracao(e.target.value)} /></Campo>
            <Campo rotulo="Categoria">
              <select className={inputClasse} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="domestica">Doméstica</option>
                <option value="empresarial">Empresarial</option>
                <option value="profunda">Limpeza Profunda</option>
                <option value="alojamento">Alojamento</option>
              </select>
            </Campo>
            <div className="sm:col-span-2 lg:col-span-4"><Btn type="submit">Criar serviço</Btn></div>
          </form>
        </Cartao>
      </div>
    </PanelShell>
  );
}
