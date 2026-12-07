"use client";

import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Btn, Cartao, ExigeSessao, Vazio } from "@/components/ui";
import { formatarEuros, useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao", ativo: true },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

export default function Favoritos() {
  const { sessao, estado, toggleFavorito } = useStore();
  const favs = estado.servicos.filter((s) => estado.favoritos.includes(s.slug));
  return (
    <PanelShell tema="cliente" titulo="Favoritos" iconeTitulo="coracao" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/favoritos" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {estado.servicos.map((s) => {
            const fav = estado.favoritos.includes(s.slug);
            return (
              <Cartao key={s.slug}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-marinho">{s.nome}</p>
                    <p className="text-sm text-[#5b6b7d]">{s.sub}</p>
                    <p className="mt-2 text-sm">A partir de <strong>{formatarEuros(s.precoBase)}</strong></p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorito(s.slug)}
                    aria-pressed={fav}
                    aria-label={fav ? `Remover ${s.nome} dos favoritos` : `Adicionar ${s.nome} aos favoritos`}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${fav ? "border-[#8654e8] bg-roxo text-white" : "border-[#d6e4f2] text-marinho"}`}
                  >
                    {fav ? "♥ Favorito" : "♡ Favoritar"}
                  </button>
                </div>
                <div className="mt-4"><Btn href={`/conta/novo-pedido?servico=${s.slug}`}>Pedir este serviço</Btn></div>
              </Cartao>
            );
          })}
        </div>
      )}
      {sessao?.role === "cliente" && favs.length === 0 && <div className="mt-4"><Vazio>Ainda não tem favoritos. Use ♡ para guardar um serviço.</Vazio></div>}
    </PanelShell>
  );
}
