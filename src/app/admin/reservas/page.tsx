"use client";

import { useState } from "react";
import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Aviso, Badge, Btn, Cartao, inputClasse, Tabela, Td } from "@/components/ui";
import { ESTADO_LABEL, formatarData, formatarEuros, useStore, type Estado } from "@/lib/store";

const estados = Object.keys(ESTADO_LABEL) as Estado[];

export default function AdminReservas() {
  const { estado, atribuirProfissional, mudarEstado, cancelarReserva, reembolsar } = useStore();
  const [filtro, setFiltro] = useState<Estado | "todos">("todos");
  const [msg, setMsg] = useState<{ tipo: "info" | "erro" | "sucesso"; texto: string } | null>(null);
  const [aberta, setAberta] = useState<string | null>(null);
  const lista = estado.reservas.filter((r) => filtro === "todos" || r.estado === filtro);
  const nome = (slug: string) => estado.servicos.find((s) => s.slug === slug)?.nome ?? slug;
  const cliente = (email: string) => estado.utilizadores.find((u) => u.email === email)?.nome ?? email;
  const aprovadas = estado.profissionais.filter((p) => p.estado === "aprovada");
  const reserva = estado.reservas.find((r) => r.id === aberta);

  const ok = (texto: string) => setMsg({ tipo: "sucesso", texto });
  const falha = (texto: string) => setMsg({ tipo: "erro", texto });

  return (
    <PanelShell tema="admin" titulo="Reservas" iconeTitulo="calendario" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/reservas" }))}>
      <div className="space-y-5">
        {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}
        <Cartao titulo="Todas as reservas" acao={
          <select className={`${inputClasse} w-auto`} value={filtro} onChange={(e) => setFiltro(e.target.value as Estado | "todos")}>
            <option value="todos">Todos os estados</option>
            {estados.map((e) => <option key={e} value={e}>{ESTADO_LABEL[e]}</option>)}
          </select>
        }>
          {lista.length === 0 ? <p className="py-6 text-center text-sm text-[#5b6b7d]">Não há reservas neste estado.</p> : (
            <Tabela cabecalhos={["Cliente", "Serviço", "Data", "Valor", "Empregada", "Estado", ""]}>
              {lista.map((r) => (
                <tr key={r.id}>
                  <Td>{cliente(r.clienteEmail)}</Td>
                  <Td>{nome(r.servico)}</Td>
                  <Td>{formatarData(r.data)} • {r.hora}</Td>
                  <Td>{formatarEuros(r.precoCent)}</Td>
                  <Td>{estado.profissionais.find((p) => p.id === r.profissionalId)?.nome ?? "—"}</Td>
                  <Td><Badge estado={r.estado} /></Td>
                  <Td><Btn tipo="texto" onClick={() => setAberta(r.id)}>Gerir</Btn></Td>
                </tr>
              ))}
            </Tabela>
          )}
        </Cartao>

        {reserva && (
          <Cartao titulo={`Reserva ${reserva.id}`} acao={<Btn tipo="texto" onClick={() => setAberta(null)}>Fechar</Btn>}>
            <p className="mb-4 text-sm text-[#5b6b7d]">{nome(reserva.servico)} • {formatarData(reserva.data)} às {reserva.hora} • {reserva.morada}</p>
            <div className="flex flex-wrap gap-2">
              {aprovadas.map((p) => (
                <Btn key={p.id} tipo="secundario" onClick={async () => { const ok = await atribuirProfissional(reserva.id, p.id); setMsg(ok ? { tipo: "sucesso", texto: `Atribuído a ${p.nome}.` } : { tipo: "erro", texto: "Não foi possível atribuir (horário ocupado ou estado inválido)." }); }}>
                  Atribuir a {p.nome}
                </Btn>
              ))}
              {reserva.estado === "aceite" && reserva.profissionalId ? <Btn tipo="sucesso" onClick={async () => { const ok = await mudarEstado(reserva.id, "confirmado", "admin"); setMsg(ok ? { tipo: "sucesso", texto: "Reserva confirmada." } : { tipo: "erro", texto: "Transição não permitida." }); }}>Confirmar</Btn> : null}
              {reserva.estado !== "concluido" && reserva.estado !== "cancelado" && <Btn tipo="perigo" onClick={async () => { (await cancelarReserva(reserva.id)) ? ok("Reserva cancelada.") : falha("Não é possível cancelar esta reserva."); }}>Cancelar reserva</Btn>}
              {reserva.estado === "cancelado" && estado.pagamentos.some((p) => p.reservaId === reserva.id && p.estado === "pago") && (
                <Btn tipo="secundario" onClick={() => { const pg = estado.pagamentos.find((p) => p.reservaId === reserva.id && p.estado === "pago"); if (pg) { reembolsar(pg.id); ok("Reembolso efetuado."); } }}>Reembolsar</Btn>
              )}
            </div>
            <ul className="mt-5 space-y-1 text-xs text-[#5b6b7d]">
              {reserva.historico.map((h, i) => <li key={i}>{new Date(h.quando).toLocaleString("pt-PT")} — {ESTADO_LABEL[h.para]} ({h.quem})</li>)}
            </ul>
          </Cartao>
        )}
      </div>
    </PanelShell>
  );
}
