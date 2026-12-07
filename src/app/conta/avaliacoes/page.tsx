"use client";

import { useState } from "react";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Btn, Cartao, ExigeSessao, inputClasse, Vazio } from "@/components/ui";
import { formatarData, useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela", ativo: true },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

export default function Avaliacoes() {
  const { sessao, estado, avaliar } = useStore();
  const [notas, setNotas] = useState<Record<string, { nota: number; texto: string }>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const minhas = estado.reservas.filter((r) => r.clienteEmail === sessao?.email);
  const porAvaliar = minhas.filter((r) => r.estado === "concluido" && !r.avaliacao);
  const feitas = minhas.filter((r) => r.avaliacao);

  const enviar = async (id: string) => {
    const n = notas[id] ?? { nota: 5, texto: "" };
    const ok = await avaliar(id, n.nota, n.texto.trim());
    setMsg(ok ? "Avaliação guardada. Obrigado." : "Não foi possível guardar a avaliação.");
  };

  return (
    <PanelShell tema="cliente" titulo="Avaliações" iconeTitulo="estrela" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/avaliacoes" />
      ) : (
        <div className="space-y-5">
          {msg && <Aviso>{msg}</Aviso>}
          <Cartao titulo="Por avaliar">
            {porAvaliar.length === 0 ? <Vazio>Não tem serviços concluídos por avaliar.</Vazio> : (
              <ul className="space-y-4">
                {porAvaliar.map((r) => {
                  const v = notas[r.id] ?? { nota: 5, texto: "" };
                  return (
                    <li key={r.id} className="rounded-xl border border-[#e3ecf7] p-4">
                      <p className="font-semibold text-marinho">{estado.servicos.find((s) => s.slug === r.servico)?.nome} • {formatarData(r.data)}</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-[120px_1fr]">
                        <select className={inputClasse} value={v.nota} onChange={(e) => setNotas({ ...notas, [r.id]: { ...v, nota: Number(e.target.value) } })} aria-label="Nota">
                          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                        </select>
                        <textarea className={inputClasse} rows={2} value={v.texto} onChange={(e) => setNotas({ ...notas, [r.id]: { ...v, texto: e.target.value } })} placeholder="Comentário (opcional)" />
                      </div>
                      <div className="mt-3"><Btn onClick={() => enviar(r.id)}>Enviar avaliação</Btn></div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Cartao>
          <Cartao titulo="Avaliações enviadas">
            {feitas.length === 0 ? <Vazio>Ainda não enviou avaliações.</Vazio> : (
              <ul className="divide-y divide-[#f0f5fb]">
                {feitas.map((r) => (
                  <li key={r.id} className="py-3">
                    <p className="font-semibold text-marinho">{r.avaliacao!.nota} ★ • {formatarData(r.data)}</p>
                    {r.avaliacao!.comentario && <p className="text-sm text-[#1d2b3a]">{r.avaliacao!.comentario}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
