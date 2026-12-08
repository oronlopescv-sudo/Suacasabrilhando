"use client";

import { useState } from "react";
import PaginaPublica from "@/components/PaginaPublica";
import { Aviso, Btn, Campo, Cartao, inputClasse } from "@/components/ui";
import { useConteudo } from "@/lib/store";

export default function Contactos() {
  const { contactos } = useConteudo();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"" | "ok" | "erro">("");

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !email.includes("@") || texto.trim().length < 5) return setEstado("erro");
    // Envio por email fica para a fase de backend; a mensagem é validada e confirmada aqui.
    setEstado("ok");
    setNome(""); setEmail(""); setTexto("");
  };

  return (
    <PaginaPublica titulo="Contactos">
      <div className="grid gap-5 md:grid-cols-2">
        <Cartao titulo="Fale connosco">
          <p className="text-sm">Email: {contactos.email}</p>
          <p className="text-sm">Telefone: {contactos.telefone}</p>
          <p className="text-sm">Morada: {contactos.morada}</p>
        </Cartao>
        <Cartao titulo="Envie uma mensagem">
          <form onSubmit={enviar} className="grid gap-3">
            <Campo rotulo="Nome"><input className={inputClasse} value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
            <Campo rotulo="Email"><input className={inputClasse} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Campo>
            <Campo rotulo="Mensagem"><textarea className={inputClasse} rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} /></Campo>
            {estado === "ok" && <Aviso tipo="sucesso">Mensagem recebida. Responderemos em breve.</Aviso>}
            {estado === "erro" && <Aviso tipo="erro">Preencha nome, email válido e uma mensagem com pelo menos 5 caracteres.</Aviso>}
            <div><Btn type="submit">Enviar</Btn></div>
          </form>
        </Cartao>
      </div>
    </PaginaPublica>
  );
}
