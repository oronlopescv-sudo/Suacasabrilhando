"use client";

import { useState } from "react";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Badge, Btn, Cartao, ExigeSessao, inputClasse, Tabela, Td, Vazio, useQuery } from "@/components/ui";
import { ESTADO_LABEL, formatarData, formatarEuros, pode, useStore, type Estado } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista", ativo: true },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

export default function Pedidos() {
  const { sessao, estado, cancelarReserva, avaliar } = useStore();
  const q = useQuery();
  const [filtro, setFiltro] = useState<"" | Estado>("");
  const [msg, setMsg] = useState<{ tipo: "info" | "erro" | "sucesso"; texto: string } | null>(null);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");

  const minhas = estado.reservas.filter((r) => r.clienteEmail === sessao?.email);
  const id = q?.get("id");
  const reserva = id ? minhas.find((r) => r.id === id) : undefined;
  const lista = minhas.filter((r) => !filtro || r.estado === filtro);
  const nomeServico = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;

  const cancelar = async (rid: string) => {
    const ok = await cancelarReserva(rid);
    setMsg(ok ? { tipo: "sucesso", texto: "Reserva cancelada. Se já tinha pago, o reembolso fica registado." } : { tipo: "erro", texto: "Esta reserva já não pode ser cancelada." });
  };

  const enviarAvaliacao = async (rid: string) => {
    const ok = await avaliar(rid, nota, comentario.trim());
    setMsg(ok ? { tipo: "sucesso", texto: "Obrigado pela avaliação." } : { tipo: "erro", texto: "Não foi possível guardar a avaliação." });
    if (ok) setComentario("");
  };

  return (
    <PanelShell tema="cliente" titulo="Meus Pedidos" iconeTitulo="lista" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/pedidos" />
      ) : reserva ? (
        <div className="space-y-5">
          <Btn tipo="texto" href="/conta/pedidos">← Voltar aos pedidos</Btn>
          <Cartao titulo={`Reserva ${reserva.id}`} acao={<Badge estado={reserva.estado} />}>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[160px_1fr]">
              <dt className="text-[#5b6b7d]">Serviço</dt><dd className="font-semibold">{nomeServico(reserva.servico)}</dd>
              <dt className="text-[#5b6b7d]">Data e hora</dt><dd>{formatarData(reserva.data)} • {reserva.hora}</dd>
              <dt className="text-[#5b6b7d]">Morada</dt><dd>{reserva.morada}</dd>
              <dt className="text-[#5b6b7d]">Imóvel</dt><dd>{reserva.tipoImovel}, {reserva.area} m²</dd>
              <dt className="text-[#5b6b7d]">Instruções</dt><dd>{reserva.instrucoes || "—"}</dd>
              <dt className="text-[#5b6b7d]">Profissional</dt><dd>{reserva.profissionalId ? estado.profissionais.find((p) => p.id === reserva.profissionalId)?.nome : "A atribuir"}</dd>
              <dt className="text-[#5b6b7d]">Total</dt><dd className="font-extrabold">{formatarEuros(reserva.precoCent)}</dd>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {pode(reserva.estado, "cancelado") && <Btn tipo="perigo" onClick={() => cancelar(reserva.id)}>Cancelar reserva</Btn>}
            </div>
            {msg && <div className="mt-4"><Aviso tipo={msg.tipo}>{msg.texto}</Aviso></div>}
          </Cartao>

          <Cartao titulo="Histórico de estados">
            <ol className="space-y-2 text-sm">
              {reserva.historico.map((h, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-[#f0f5fb] pb-2">
                  <span>{ESTADO_LABEL[h.para]}</span>
                  <span className="text-[#5b6b7d]">{new Date(h.quando).toLocaleString("pt-PT")}</span>
                </li>
              ))}
            </ol>
          </Cartao>

          {reserva.estado === "concluido" && !reserva.avaliacao && (
            <Cartao titulo="Avalie o serviço">
              <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                <select className={inputClasse} value={nota} onChange={(e) => setNota(Number(e.target.value))} aria-label="Nota">
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                </select>
                <textarea className={inputClasse} rows={2} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Como correu o serviço?" />
              </div>
              <div className="mt-3"><Btn onClick={() => enviarAvaliacao(reserva.id)}>Enviar avaliação</Btn></div>
            </Cartao>
          )}
        </div>
      ) : (
        <Cartao>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold text-marinho">
              Estado{" "}
              <select className={`${inputClasse} ml-2 w-auto`} value={filtro} onChange={(e) => setFiltro(e.target.value as "" | Estado)}>
                <option value="">Todos</option>
                {(Object.keys(ESTADO_LABEL) as Estado[]).map((e) => <option key={e} value={e}>{ESTADO_LABEL[e]}</option>)}
              </select>
            </label>
          </div>
          {msg && <div className="mb-4"><Aviso tipo={msg.tipo}>{msg.texto}</Aviso></div>}
          {lista.length === 0 ? (
            <Vazio>Não há pedidos com este estado.</Vazio>
          ) : (
            <Tabela cabecalhos={["Reserva", "Serviço", "Data", "Estado", "Total", ""]}>
              {lista.map((r) => (
                <tr key={r.id}>
                  <Td className="font-mono text-xs">{r.id}</Td>
                  <Td>{nomeServico(r.servico)}</Td>
                  <Td>{formatarData(r.data)} • {r.hora}</Td>
                  <Td><Badge estado={r.estado} /></Td>
                  <Td>{formatarEuros(r.precoCent)}</Td>
                  <Td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Btn tipo="secundario" href={`/conta/pedidos?id=${r.id}`}>Ver detalhes</Btn>
                      {pode(r.estado, "cancelado") && <Btn tipo="perigo" onClick={() => cancelar(r.id)}>Cancelar</Btn>}
                    </div>
                  </Td>
                </tr>
              ))}
            </Tabela>
          )}
        </Cartao>
      )}
    </PanelShell>
  );
}
