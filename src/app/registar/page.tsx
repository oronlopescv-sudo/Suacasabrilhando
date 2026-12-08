"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Btn, Campo, Cartao, inputClasse } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Registar() {
  const { registar } = useStore();
  const router = useRouter();
  const [dados, setDados] = useState({ nome: "", email: "", telefone: "", password: "", aceito: false });
  const [erro, setErro] = useState("");

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dados.nome.trim().length < 2) return setErro("Indique o seu nome.");
    if (!dados.aceito) return setErro("Aceite os termos e a política de privacidade para continuar.");
    const r = await registar({ nome: dados.nome.trim(), email: dados.email, telefone: dados.telefone.trim(), password: dados.password });
    if (!r.ok) return setErro(r.erro);
    router.push("/conta");
  };

  return (
    <PaginaPublica titulo="Registar">
      <Cartao>
        <form onSubmit={enviar} className="grid gap-4">
          <Campo rotulo="Nome completo">
            <input className={inputClasse} value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} required />
          </Campo>
          <Campo rotulo="Email">
            <input className={inputClasse} type="email" value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} required />
          </Campo>
          <Campo rotulo="Telefone">
            <input className={inputClasse} type="tel" value={dados.telefone} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} />
          </Campo>
          <Campo rotulo="Palavra-passe" ajuda="Pelo menos 8 caracteres.">
            <input className={inputClasse} type="password" value={dados.password} onChange={(e) => setDados({ ...dados, password: e.target.value })} required />
          </Campo>
          <label className="flex items-start gap-2 text-sm text-marinho">
            <input type="checkbox" className="mt-1" checked={dados.aceito} onChange={(e) => setDados({ ...dados, aceito: e.target.checked })} />
            <span>Aceito os <a href="/termos" className="font-semibold text-azul">termos e condições</a> e a <a href="/privacidade" className="font-semibold text-azul">política de privacidade</a>.</span>
          </label>
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <Btn type="submit">Criar conta</Btn>
        </form>
        <p className="mt-5 text-sm text-marinho">
          Já tem conta? <a href="/entrar" className="font-semibold text-azul">Entrar</a>
        </p>
        <p className="mt-2 text-sm text-marinho">
          É profissional de limpeza? <a href="/tornar-se-profissional" className="font-semibold text-azul">Candidate-se aqui</a>
        </p>
      </Cartao>
    </PaginaPublica>
  );
}
