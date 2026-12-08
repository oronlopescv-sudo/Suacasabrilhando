"use client";

import { useEffect, useState } from "react";
import PanelShell, { type MenuItem } from "@/components/PanelShell";
import { Aviso, Btn, Campo, Cartao, ExigeSessao, inputClasse, useQuery } from "@/components/ui";
import { calcularPreco, formatarEuros, HORAS, horaOcupada, useStore } from "@/lib/store";

const menu: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];

const TIPOS = ["Apartamento", "Moradia", "Escritório", "Loja", "Outro"];
const PASSOS = ["Serviço", "Morada", "Data", "Resumo", "Pagamento"];

export default function NovoPedido() {
  const { sessao, estado, confirmarReserva } = useStore();
  const q = useQuery();
  const [passo, setPasso] = useState(0);
  const [servico, setServico] = useState("");
  const [opcoes, setOpcoes] = useState<string[]>([]);
  const [morada, setMorada] = useState("");
  const [tipoImovel, setTipoImovel] = useState(TIPOS[0]);
  const [area, setArea] = useState("");
  const [instrucoes, setInstrucoes] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [promo, setPromo] = useState("");
  const [erro, setErro] = useState("");
  const [feito, setFeito] = useState<string | null>(null);

  useEffect(() => {
    if (!q) return;
    const s = q.get("servico");
    if (s) setServico(s);
  }, [q]);

  const [hoje, setHoje] = useState("");
  useEffect(() => setHoje(new Date().toISOString().slice(0, 10)), []);
  const srv = estado.servicos.find((s) => s.slug === servico);
  const promoAtiva = estado.promos.find((p) => p.ativo && p.codigo === promo.trim().toUpperCase());
  const calc = srv ? calcularPreco(srv, opcoes, Number(area) || 0, promoAtiva?.percent ?? 0) : null;

  const validarPasso = (): string | null => {
    if (passo === 0 && (!srv || !srv.ativo)) return "Escolha um serviço.";
    if (passo === 1) {
      if (morada.trim().length < 5) return "Indique a morada completa.";
      if (!(Number(area) > 0)) return "Indique a dimensão aproximada em m².";
    }
    if (passo === 2) {
      if (!data || data < hoje) return "Escolha uma data a partir de hoje.";
      if (!hora) return "Escolha um horário.";
      if (horaOcupada(estado, data, hora)) return "Este horário já não está disponível.";
    }
    if (passo === 3 && promo.trim() && !promoAtiva) return "Código promocional inválido.";
    return null;
  };

  const avancar = () => {
    const e = validarPasso();
    setErro(e ?? "");
    if (!e) setPasso((p) => Math.min(p + 1, 4));
  };

  const [aPagarOnline, setAPagarOnline] = useState(false);

  // Pagamento online: cria a sessão Stripe no servidor e redireciona o cliente para o checkout.
  const pagarOnline = async () => {
    if (!srv) return;
    setAPagarOnline(true);
    setErro("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ servico: srv.slug, opcoes, data, hora, morada: morada.trim(), tipoImovel, area: Number(area), instrucoes: instrucoes.trim(), promo: promo.trim() }),
      });
      const dados = await res.json();
      if (!res.ok || !dados.url) throw new Error(dados.erro ?? "Não foi possível iniciar o pagamento.");
      window.location.href = dados.url;
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível iniciar o pagamento.");
      setAPagarOnline(false);
    }
  };

  const pagar = async () => {
    if (!srv) return;
    const r = await confirmarReserva(
      { servico: srv.slug, opcoes, data, hora, morada: morada.trim(), tipoImovel, area: Number(area), instrucoes: instrucoes.trim() },
      promo.trim(),
    );
    if (!r.ok) return setErro(r.erro);
    setFeito(r.id);
    setErro("");
  };

  return (
    <PanelShell tema="cliente" titulo="Novo pedido" iconeTitulo="lista" menu={menu}>
      {!sessao || sessao.role !== "cliente" ? (
        <ExigeSessao papel="cliente" voltar="/conta/novo-pedido" />
      ) : feito ? (
        <Cartao>
          <Aviso tipo="sucesso">Pagamento confirmado. A reserva <strong>{feito}</strong> foi criada e está por atribuir a uma profissional.</Aviso>
          <div className="mt-4 flex gap-3">
            <Btn href={`/conta/pedidos?id=${feito}`}>Ver reserva</Btn>
            <Btn tipo="secundario" onClick={() => { setFeito(null); setPasso(0); setServico(""); setOpcoes([]); setMorada(""); setArea(""); setInstrucoes(""); setData(""); setHora(""); setPromo(""); }}>Novo pedido</Btn>
          </div>
        </Cartao>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <Cartao>
            <ol className="mb-6 flex flex-wrap gap-2 text-xs font-semibold">
              {PASSOS.map((p, i) => (
                <li key={p} className={`rounded-full px-3 py-1 ${i === passo ? "bg-azul text-white" : i < passo ? "bg-[#d9f7e5] text-[#14603a]" : "bg-fundo text-[#5b6b7d]"}`}>
                  {i + 1}. {p}
                </li>
              ))}
            </ol>

            {passo === 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {estado.servicos.filter((s) => s.ativo).map((s) => (
                  <label key={s.slug} className={`cursor-pointer rounded-xl border p-4 ${servico === s.slug ? "border-azul bg-[#eaf4fd]" : "border-[#d6e4f2]"}`}>
                    <input type="radio" name="servico" className="sr-only" checked={servico === s.slug} onChange={() => { setServico(s.slug); setOpcoes([]); }} />
                    <p className="font-bold text-marinho">{s.nome}</p>
                    <p className="text-sm text-[#5b6b7d]">{s.sub}</p>
                    <p className="mt-2 text-sm">A partir de <strong>{formatarEuros(s.precoBase)}</strong> • {s.duracaoH} h</p>
                  </label>
                ))}
                {srv && srv.opcoes.length > 0 && (
                  <fieldset className="sm:col-span-2">
                    <legend className="mb-2 text-sm font-semibold text-marinho">Opções adicionais</legend>
                    {srv.opcoes.map((o) => (
                      <label key={o.id} className="mr-4 inline-flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={opcoes.includes(o.id)} onChange={(e) => setOpcoes(e.target.checked ? [...opcoes, o.id] : opcoes.filter((x) => x !== o.id))} />
                        {o.nome} (+{formatarEuros(o.preco)})
                      </label>
                    ))}
                  </fieldset>
                )}
              </div>
            )}

            {passo === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {estado.moradas.length > 0 && (
                  <div className="sm:col-span-2">
                    <Campo rotulo="Usar uma morada guardada" ajuda="Guardadas em Meu painel → Moradas">
                      <select
                        className={inputClasse}
                        value=""
                        onChange={(e) => {
                          const m = estado.moradas.find((x) => x.id === e.target.value);
                          if (!m) return;
                          setMorada(m.morada);
                          setInstrucoes(m.instrucoes);
                          setArea(m.area ? String(m.area) : "");
                          const paraTipo: Record<string, string> = { apartamento: "Apartamento", casa: "Moradia", escritorio: "Escritório", loja: "Loja" };
                          setTipoImovel(paraTipo[m.tipoImovel] ?? TIPOS[0]);
                        }}
                      >
                        <option value="">— Escolher morada guardada —</option>
                        {estado.moradas.map((m) => (
                          <option key={m.id} value={m.id}>{m.titulo} · {m.morada.slice(0, 42)}</option>
                        ))}
                      </select>
                    </Campo>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <Campo rotulo="Morada completa">
                    <input className={inputClasse} value={morada} onChange={(e) => setMorada(e.target.value)} placeholder="Rua, número, localidade" />
                  </Campo>
                </div>
                <Campo rotulo="Tipo de imóvel">
                  <select className={inputClasse} value={tipoImovel} onChange={(e) => setTipoImovel(e.target.value)}>
                    {TIPOS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Campo>
                <Campo rotulo="Dimensão aproximada (m²)" ajuda="Até 60 m² (preço base), 61 a 120 m² (+30%), acima (+60%).">
                  <input className={inputClasse} type="number" min={1} value={area} onChange={(e) => setArea(e.target.value)} />
                </Campo>
                <div className="sm:col-span-2">
                  <Campo rotulo="Instruções de acesso">
                    <textarea className={inputClasse} rows={3} value={instrucoes} onChange={(e) => setInstrucoes(e.target.value)} placeholder="Código do portão, andar, animais, etc." />
                  </Campo>
                </div>
              </div>
            )}

            {passo === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Campo rotulo="Data">
                  <input className={inputClasse} type="date" min={hoje} value={data} onChange={(e) => { setData(e.target.value); setHora(""); }} />
                </Campo>
                <div>
                  <p className="mb-2 text-sm font-semibold text-marinho">Horário</p>
                  <div className="grid grid-cols-4 gap-2">
                    {HORAS.map((h) => {
                      const ocupada = !!data && horaOcupada(estado, data, h);
                      return (
                        <button
                          key={h}
                          type="button"
                          disabled={!data || ocupada}
                          onClick={() => setHora(h)}
                          className={`rounded-lg border px-2 py-2 text-sm font-semibold disabled:opacity-40 ${hora === h ? "border-azul bg-azul text-white" : "border-[#d6e4f2] bg-white text-marinho"}`}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                  {!data && <p className="mt-2 text-xs text-[#5b6b7d]">Escolha primeiro uma data.</p>}
                </div>
              </div>
            )}

            {passo === 3 && calc && srv && (
              <div className="space-y-4 text-sm">
                <dl className="grid grid-cols-[140px_1fr] gap-y-2">
                  <dt className="text-[#5b6b7d]">Serviço</dt><dd className="font-semibold">{srv.nome}</dd>
                  <dt className="text-[#5b6b7d]">Data e hora</dt><dd>{data} • {hora}</dd>
                  <dt className="text-[#5b6b7d]">Morada</dt><dd>{morada}</dd>
                  <dt className="text-[#5b6b7d]">Imóvel</dt><dd>{tipoImovel}, {area} m²</dd>
                  <dt className="text-[#5b6b7d]">Opções</dt><dd>{calc.opcoes.length ? calc.opcoes.map((o) => o.nome).join(", ") : "Nenhuma"}</dd>
                </dl>
                <Campo rotulo="Código promocional (opcional)">
                  <input className={inputClasse} value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Ex.: BEMVINDO10" />
                </Campo>
              </div>
            )}

            {passo === 4 && calc && (
              <div className="space-y-4">
                {q?.get("cancelado") && <Aviso tipo="info">Pagamento cancelado. Pode tentar novamente quando quiser.</Aviso>}
                <p className="text-2xl font-extrabold text-marinho">{formatarEuros(calc.total)}</p>
                <Btn onClick={pagarOnline} disabled={aPagarOnline} className="w-full py-3">{aPagarOnline ? "A abrir o pagamento…" : "Pagar online com cartão (Stripe)"}</Btn>
                <Btn tipo="secundario" onClick={pagar} className="w-full py-3">Pagamento de teste (sem cobrança)</Btn>
              </div>
            )}

            {erro && <div className="mt-4"><Aviso tipo="erro">{erro}</Aviso></div>}

            <div className="mt-6 flex justify-between">
              <Btn tipo="secundario" onClick={() => { setErro(""); setPasso((p) => Math.max(0, p - 1)); }} disabled={passo === 0}>← Voltar</Btn>
              {passo < 4 && <Btn onClick={avancar}>Seguinte →</Btn>}
            </div>
          </Cartao>

          <Cartao titulo="Preço">
            {calc && srv ? (
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt>{srv.nome}</dt><dd>{formatarEuros(srv.precoBase)}</dd></div>
                <div className="flex justify-between"><dt>Ajuste por dimensão (×{calc.multiplicador})</dt><dd>{formatarEuros(Math.round(srv.precoBase * calc.multiplicador) - srv.precoBase)}</dd></div>
                {calc.opcoes.map((o) => <div key={o.id} className="flex justify-between"><dt>{o.nome}</dt><dd>{formatarEuros(o.preco)}</dd></div>)}
                {calc.desconto > 0 && <div className="flex justify-between text-[#14803f]"><dt>Desconto {promoAtiva?.codigo}</dt><dd>−{formatarEuros(calc.desconto)}</dd></div>}
                <div className="flex justify-between border-t border-[#e3ecf7] pt-2 text-base font-extrabold text-marinho"><dt>Total</dt><dd>{formatarEuros(calc.total)}</dd></div>
              </dl>
            ) : (
              <p className="text-sm text-[#5b6b7d]">Escolha um serviço para ver o preço.</p>
            )}
          </Cartao>
        </div>
      )}
    </PanelShell>
  );
}
