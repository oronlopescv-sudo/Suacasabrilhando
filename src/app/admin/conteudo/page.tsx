"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Aviso, Btn, Campo, Cartao, inputClasse, Vazio } from "@/components/ui";
import { useStore, type ConteudoSite } from "@/lib/store";

const IMAGENS = [
  "/imagens/hero-foto-direita-mockup.jpg",
  "/imagens/banner-sala-cliente-mockup.jpg",
  "/imagens/banner-material-limpeza-mockup.jpg",
  "/imagens/hero-mulher-limpeza-mockup.jpg",
  "/imagens/pedido-miniatura-1-mockup.jpg",
  "/imagens/pedido-miniatura-2-mockup.jpg",
  "/imagens/equipa-limpeza-mockup.jpg",
  "/imagens/servico-miniatura-1-mockup.jpg",
];

const clonar = (c: ConteudoSite): ConteudoSite => ({
  slides: c.slides.map((s) => ({ ...s })),
  passos: c.passos.map((p) => ({ ...p })),
  beneficios: c.beneficios.map((b) => ({ ...b })),
  faq: c.faq.map((f) => ({ ...f })),
  contactos: { ...c.contactos },
});

export default function AdminConteudo() {
  const { estado, guardarConteudo } = useStore();
  const [rascunho, setRascunho] = useState<ConteudoSite>(() => clonar(estado.conteudo));
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [aGuardar, setAGuardar] = useState(false);

  const mudarLinha = (lista: "slides" | "passos" | "beneficios", i: number, campo: string, v: string) =>
    setRascunho((r) => ({ ...r, [lista]: r[lista].map((x, j) => (j === i ? { ...x, [campo]: v } : x)) } as ConteudoSite));
  const mudarFaq = (i: number, campo: "pergunta" | "resposta", v: string) =>
    setRascunho((r) => ({ ...r, faq: r.faq.map((x, j) => (j === i ? { ...x, [campo]: v } : x)) }));

  const guardar = async () => {
    if (rascunho.slides.length < 1) return setMsg({ tipo: "erro", texto: "O carrossel precisa de pelo menos um slide." });
    if (rascunho.passos.length < 1) return setMsg({ tipo: "erro", texto: "Como funciona precisa de pelo menos um passo." });
    if (rascunho.beneficios.length < 1) return setMsg({ tipo: "erro", texto: "Os benefícios precisam de pelo menos um item." });
    if (rascunho.faq.length < 1) return setMsg({ tipo: "erro", texto: "A FAQ precisa de pelo menos uma pergunta." });
    setAGuardar(true);
    const ok = await guardarConteudo(rascunho);
    setAGuardar(false);
    setMsg(ok ? { tipo: "ok", texto: "Conteúdo guardado — o sítio mostra a nova versão já na próxima visita." } : null);
  };

  return (
    <PanelShell tema="admin" titulo="Conteúdo" iconeTitulo="casaLimpa" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/conteudo" }))}>
      <div className="space-y-5">
        <Cartao titulo="Guardar" acao={<Btn onClick={guardar} disabled={aGuardar}>{aGuardar ? "A guardar…" : "Guardar conteúdo"}</Btn>}>
          {msg && <div className={msg.tipo === "erro" ? "mb-2" : ""}><Aviso tipo={msg.tipo === "ok" ? "sucesso" : "erro"}>{msg.texto}</Aviso></div>}
          <p className="text-sm text-[#5b6b7d]">Alterações valem para TODO o sítio (início, contactos, FAQ). Recarregue a página do sítio para ver a versão nova.</p>
        </Cartao>

        <Cartao titulo="Carrossel da entrada" acao={
          <Btn tipo="secundario" onClick={() => setRascunho((r) => ({ ...r, slides: [...r.slides, { titulo: "", imagem: IMAGENS[0], destaque: "", texto: "" }] }))}>+ Slide</Btn>
        }>
          <div className="space-y-4">
            {rascunho.slides.length === 0 && <Vazio>Sem slides — acrescente um.</Vazio>}
            {rascunho.slides.map((s, i) => (
              <div key={i} className="grid gap-3 rounded-xl bg-fundo p-3.5 sm:grid-cols-2">
                <Campo rotulo={`Slide ${i + 1} — título`}><input className={inputClasse} value={s.titulo} onChange={(e) => mudarLinha("slides", i, "titulo", e.target.value)} /></Campo>
                <Campo rotulo="Palavra em azul (destaque)"><input className={inputClasse} value={s.destaque} onChange={(e) => mudarLinha("slides", i, "destaque", e.target.value)} /></Campo>
                <Campo rotulo="Texto" ajuda="Duas linhas com Enter"><textarea className={inputClasse} rows={2} value={s.texto} onChange={(e) => mudarLinha("slides", i, "texto", e.target.value)} /></Campo>
                <Campo rotulo="Imagem">
                  <select className={inputClasse} value={IMAGENS.includes(s.imagem) ? s.imagem : IMAGENS[0]} onChange={(e) => mudarLinha("slides", i, "imagem", e.target.value)}>
                    {IMAGENS.map((img) => <option key={img} value={img}>{img.replace("/imagens/", "")}</option>)}
                  </select>
                  {s.imagem && !IMAGENS.includes(s.imagem) && <p className="text-xs text-[#5b6b7d]">Imagem em uso: {s.imagem} (mantida até trocar)</p>}
                </Campo>
                <div className="sm:col-span-2"><Btn tipo="perigo" onClick={() => setRascunho((r) => ({ ...r, slides: r.slides.filter((_, j) => j !== i) }))}>Remover slide {i + 1}</Btn></div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Como funciona (passos)" acao={
          <Btn tipo="secundario" onClick={() => setRascunho((r) => ({ ...r, passos: [...r.passos, { titulo: "", texto: "", icone: "check" }] }))} disabled={rascunho.passos.length >= 3}>+ Passo</Btn>
        }>
          <div className="space-y-4">
            {rascunho.passos.map((p, i) => (
              <div key={i} className="grid gap-3 rounded-xl bg-fundo p-3.5 sm:grid-cols-2">
                <Campo rotulo={`Passo ${i + 1} — título`}><input className={inputClasse} value={p.titulo} onChange={(e) => mudarLinha("passos", i, "titulo", e.target.value)} /></Campo>
                <Campo rotulo="Texto"><input className={inputClasse} value={p.texto} onChange={(e) => mudarLinha("passos", i, "texto", e.target.value)} /></Campo>
                <div><Btn tipo="perigo" onClick={() => setRascunho((r) => ({ ...r, passos: r.passos.filter((_, j) => j !== i) }))}>Remover</Btn></div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Benefícios" acao={
          <Btn tipo="secundario" onClick={() => setRascunho((r) => ({ ...r, beneficios: [...r.beneficios, { titulo: "", texto: "", icone: "check" }] }))} disabled={rascunho.beneficios.length >= 6}>+ Benefício</Btn>
        }>
          <div className="space-y-4">
            {rascunho.beneficios.map((b, i) => (
              <div key={i} className="grid gap-3 rounded-xl bg-fundo p-3.5 sm:grid-cols-2">
                <Campo rotulo={`Benefício ${i + 1} — título`}><input className={inputClasse} value={b.titulo} onChange={(e) => mudarLinha("beneficios", i, "titulo", e.target.value)} /></Campo>
                <Campo rotulo="Texto"><input className={inputClasse} value={b.texto} onChange={(e) => mudarLinha("beneficios", i, "texto", e.target.value)} /></Campo>
                <div><Btn tipo="perigo" onClick={() => setRascunho((r) => ({ ...r, beneficios: r.beneficios.filter((_, j) => j !== i) }))}>Remover</Btn></div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Perguntas frequentes (FAQ)" acao={
          <Btn tipo="secundario" onClick={() => setRascunho((r) => ({ ...r, faq: [...r.faq, { pergunta: "", resposta: "" }] }))}>+ Pergunta</Btn>
        }>
          <div className="space-y-4">
            {rascunho.faq.map((f, i) => (
              <div key={i} className="space-y-3 rounded-xl bg-fundo p-3.5">
                <Campo rotulo={`Pergunta ${i + 1}`}><input className={inputClasse} value={f.pergunta} onChange={(e) => mudarFaq(i, "pergunta", e.target.value)} /></Campo>
                <Campo rotulo="Resposta"><textarea className={inputClasse} rows={2} value={f.resposta} onChange={(e) => mudarFaq(i, "resposta", e.target.value)} /></Campo>
                <div><Btn tipo="perigo" onClick={() => setRascunho((r) => ({ ...r, faq: r.faq.filter((_, j) => j !== i) }))}>Remover</Btn></div>
              </div>
            ))}
          </div>
        </Cartao>

        <Cartao titulo="Contactos (sítio e rodapé)">
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Email"><input className={inputClasse} type="email" value={rascunho.contactos.email} onChange={(e) => setRascunho((r) => ({ ...r, contactos: { ...r.contactos, email: e.target.value } }))} /></Campo>
            <Campo rotulo="Telefone"><input className={inputClasse} value={rascunho.contactos.telefone} onChange={(e) => setRascunho((r) => ({ ...r, contactos: { ...r.contactos, telefone: e.target.value } }))} /></Campo>
            <Campo rotulo="Morada"><input className={inputClasse} value={rascunho.contactos.morada} onChange={(e) => setRascunho((r) => ({ ...r, contactos: { ...r.contactos, morada: e.target.value } }))} /></Campo>
          </div>
        </Cartao>
      </div>
    </PanelShell>
  );
}
