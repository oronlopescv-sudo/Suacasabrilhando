"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Btn, Campo, Cartao, inputClasse, useQuery } from "@/components/ui";
import { useStore } from "@/lib/store";

function Entrar() {
  const { login, sessao, pronto } = useStore();
  const router = useRouter();
  const q = useQuery();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");

  const destino = (role: string | undefined, voltar: string | null) => {
    if (voltar && voltar.startsWith("/")) return voltar;
    return role === "profissional" ? "/profissional" : role === "admin" ? "/admin" : "/conta";
  };

  useEffect(() => {
    if (pronto && sessao && q) router.replace(destino(sessao.role, q.get("voltar")));
  }, [pronto, sessao, q, router]);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const r = login(email, password);
    if (!r.ok) return setErro(r.erro);
    router.push(destino(r.role, q?.get("voltar") ?? null));
  };

  return (
    <PaginaPublica titulo="Entrar">
      <Cartao>
        <form onSubmit={enviar} className="grid gap-4">
          <Campo rotulo="Email">
            <input className={inputClasse} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Campo>
          <Campo rotulo="Palavra-passe">
            <input className={inputClasse} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Campo>
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <Btn type="submit">Entrar</Btn>
        </form>
        <p className="mt-5 text-sm text-marinho">
          Ainda não tem conta? <a href="/registar" className="font-semibold text-azul">Registar</a>
        </p>
        <div className="mt-5 rounded-lg bg-[#fff7d6] p-4 text-xs text-[#5b4300]">
          <p className="mb-1 font-bold">Contas de demonstração (DEMO)</p>
          <p>cliente@demo.local / cliente123</p>
          <p>profissional@demo.local / prof123</p>
          <p>admin@demo.local / admin123</p>
        </div>
      </Cartao>
    </PaginaPublica>
  );
}

export default function Pagina() {
  return <Entrar />;
}
