"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function AdminRelatorios() {
  const { estado } = useStore();

  const descarregar = (nome: string, linhas: (string | number)[][]) => {
    const csv = linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reservas = () => descarregar("reservas.csv", [
    ["Id", "Cliente", "Serviço", "Data", "Hora", "Estado", "Valor (€)"],
    ...estado.reservas.map((r) => [r.id, r.clienteEmail, r.servico, r.data, r.hora, r.estado, (r.precoCent / 100).toFixed(2)]),
  ]);
  const pagamentos = () => descarregar("pagamentos.csv", [
    ["Data", "Reserva", "Bruto (€)", "Taxas (€)", "Comissão (€)", "Líquido (€)", "Estado"],
    ...estado.pagamentos.map((p) => [p.data, p.reservaId, (p.bruto / 100).toFixed(2), (p.taxas / 100).toFixed(2), (p.comissao / 100).toFixed(2), (p.liquido / 100).toFixed(2), p.estado]),
  ]);
  const profissionais = () => descarregar("profissionais.csv", [
    ["Nome", "Zona", "Telefone", "Estado", "Avaliação"],
    ...estado.profissionais.map((p) => [p.nome, p.zona, p.telefone, p.estado, p.avaliacao]),
  ]);

  return (
    <PanelShell tema="admin" titulo="Relatórios" iconeTitulo="ficheiro" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/relatorios" }))}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Cartao titulo="Reservas"><p className="mb-4 text-sm text-[#5b6b7d]">Todas as reservas em CSV.</p><Btn onClick={reservas}>Exportar CSV</Btn></Cartao>
        <Cartao titulo="Pagamentos"><p className="mb-4 text-sm text-[#5b6b7d]">Bruto, taxas, comissões e líquido.</p><Btn onClick={pagamentos}>Exportar CSV</Btn></Cartao>
        <Cartao titulo="Empregadas"><p className="mb-4 text-sm text-[#5b6b7d]">Lista de empregadas e estados.</p><Btn onClick={profissionais}>Exportar CSV</Btn></Cartao>
      </div>
    </PanelShell>
  );
}
