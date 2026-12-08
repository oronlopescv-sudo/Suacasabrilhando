"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Btn, Campo, Cartao, inputClasse } from "@/components/ui";
import { useStore } from "@/lib/store";

// Candidatura pública de profissional. A conta nasce «Em análise» — sem
// aprovação da administração ninguém recebe pedidos.
export default function TornarSeProfissional() {
  const { candidatarProfissional, estado } = useStore();
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [passe, setPasse] = useState("");
  const [zona, setZona] = useState("");
  const [apresentacao, setApresentacao] = useState("");
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  const jaEProfissional = estado.utilizadores.some((u) => u.role === "profissional" && u.email === estado.sessaoEmail);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(nome.trim().length >= 2) || !email.includes("@") || passe.length < 8 || zona.trim().length < 2 || apresentacao.trim().length < 20) {
      setMsg({ tipo: "erro", texto: "Preencha tudo: nome, email, palavra-passe (8+ carateres), zona e uma apresentação com pelo menos 20 carateres." });
      return;
    }
    setAEnviar(true);
    setMsg(null);
    const r = await candidatarProfissional({ nome: nome.trim(), email, telefone: telefone.trim(), password: passe, zona: zona.trim(), apresentacao: apresentacao.trim() });
    setAEnviar(false);
    if (!r.ok) { setMsg({ tipo: "erro", texto: r.erro }); return; }
    setMsg({ tipo: "ok", texto: "Candidatura registada. A conta fica «Em análise» até à aprovação pela administração." });
    setTimeout(() => router.push("/profissional"), 1200);
  };

  return (
    <PaginaPublica titulo="Ser profissional">
      <div className="mx-auto max-w-2xl space-y-4">
        <Cartao titulo="Candidate-se">
          <p className="text-sm text-[#3d5168]">
            Trabalhamos com profissionais de limpeza verificadas. Depois de registar, a candidatura fica
            <strong> «Em análise»</strong> — assim que a administração aprovar, começam a aparecer pedidos disponíveis na sua zona.
          </p>
        </Cartao>
        {jaEProfissional && <Aviso tipo="sucesso">Já tem conta de profissional — veja o estado no painel.</Aviso>}
        {msg && <Aviso tipo={msg.tipo === "ok" ? "sucesso" : "erro"}>{msg.texto}</Aviso>}
        <Cartao titulo="Dados">
          <form onSubmit={enviar} className="grid gap-4">
            <Campo rotulo="Nome completo"><input className={inputClasse} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" /></Campo>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Email"><input className={inputClasse} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
              <Campo rotulo="Telefone"><input className={inputClasse} value={telefone} onChange={(e) => setTelefone(e.target.value)} /></Campo>
            </div>
            <Campo rotulo="Palavra-passe" ajuda="Pelo menos 8 carateres"><input className={inputClasse} type="password" value={passe} onChange={(e) => setPasse(e.target.value)} /></Campo>
            <Campo rotulo="Zona onde aceita trabalhar" ajuda="Ex.: Mindelo, São Vicente"><input className={inputClasse} value={zona} onChange={(e) => setZona(e.target.value)} /></Campo>
            <Campo rotulo="Breve apresentação profissional" ajuda="Experiência, serviços que faz — 20+ carateres">
              <textarea className={inputClasse} rows={4} value={apresentacao} onChange={(e) => setApresentacao(e.target.value)} />
            </Campo>
            <div><Btn type="submit" disabled={aEnviar}>{aEnviar ? "A candidatar…" : "Enviar candidatura"}</Btn></div>
          </form>
        </Cartao>
      </div>
    </PaginaPublica>
  );
}
