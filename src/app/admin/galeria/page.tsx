"use client";

import PanelShell from "@/components/PanelShell";
import { menuAdmin } from "@/components/menus";
import { Btn, Cartao, Vazio } from "@/components/ui";
import { formatarData, useStore } from "@/lib/store";

export default function AdminGaleria() {
  const { estado, removerComentario } = useStore();
  const total = estado.galeria.reduce((s, g) => s + g.comentarios.length, 0);
  return (
    <PanelShell tema="admin" titulo="Galeria e comentários" iconeTitulo="mensagem" menu={menuAdmin.map((m) => ({ ...m, ativo: m.href === "/admin/galeria" }))}>
      <div className="space-y-5">
        <p className="text-sm text-[#5b6b7d]">{estado.galeria.length} fotografias · {total} comentários. Pode remover comentários impróprios.</p>
        {estado.galeria.map((g) => (
          <Cartao key={g.id} titulo={g.titulo}>
            {g.comentarios.length === 0 ? <Vazio>Sem comentários.</Vazio> : (
              <ul className="space-y-3">
                {g.comentarios.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-fundo p-3">
                    <div>
                      <p className="text-sm font-bold text-marinho">{c.autor} <span className="text-xs font-normal text-[#5b6b7d]">· {formatarData(c.quando)}</span></p>
                      <p className="mt-1 text-sm">{c.texto}</p>
                    </div>
                    <Btn tipo="perigo" onClick={() => removerComentario(g.id, c.id)}>Remover</Btn>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        ))}
      </div>
    </PanelShell>
  );
}
