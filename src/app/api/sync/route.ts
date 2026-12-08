import { connection } from 'next/server';
import { NextResponse } from "next/server";
import { lerSessao } from "@/lib/sessao";
import { servicos, promos, comissao, reservasDoCliente, reservasTodas, reservasDeProfissional,
  profissionais, pagamentos, favoritosDe, mensagens, galeria, utilizadorPorEmail, db, conteudoDoSite, moradasDe, notificacoesDe, listarClientes } from "@/lib/db";

function erro(m: string, estado = 503) { return NextResponse.json({ erro: m }, { status: estado }); }

// Sincronização: devolve só o que cada papel pode ver. Sem base, devolve
// estruturas vazias + marcador (os ecrãs ficam honestamente vazios).
export async function GET() {
  await connection();
  const sess = await lerSessao();
  if (!db()) {
    return NextResponse.json({
      ...semDados(),
      sessaoEmail: sess?.email ?? null,
      ligado: false,
    });
  }
  const servicosLista = await servicos();
  const profs = await profissionais();
  const pct = await comissao();
  const galeriaItens = await galeria();
  const msgs = await mensagens();
  const promosLista = await promos();
  const conteudo = await conteudoDoSite();
  const base = {
    servicos: servicosLista.map((s) => ({ slug: s.slug, nome: s.nome, sub: s.sub, categoria: s.categoria, precoBase: s.preco_cents, duracaoH: s.duracao_h, opcoes: s.opcoes, ativo: s.ativo })),
    profissionais: profs,
    promos: promosLista,
    comissaoPercent: pct,
    galeria: galeriaItens,
    mensagens: msgs.map((m) => ({ id: m.id, de: m.de_papel, para: m.para_papel, texto: m.texto, quando: m.criada_em })),
    conteudo: (conteudo && typeof conteudo === 'object') ? conteudo : null,
    ligado: true,
  };
  if (!sess) {
    return NextResponse.json({ ...base, utilizadores: [], sessaoEmail: null, reservas: [], pagamentos: [], favoritos: [], moradas: [], notificacoes: [], notificacoesNovas: 0 });
  }
  const eu = await utilizadorPorEmail(sess.email);
  const euShape = { email: sess.email, password: "", nome: sess.nome, telefone: sess.telefone, role: sess.papel as never, workerId: eu?.worker_id != null ? String(eu.worker_id) : undefined };
  const clientes = sess.papel === "admin" ? await listarClientes() : [];
  const utilizadores = sess.papel === "admin"
    ? [euShape, ...clientes.map((c) => ({ email: c.email, password: "", nome: c.nome, telefone: c.telefone, role: "cliente" as never }))]
    : [euShape];
  if (sess.papel === "admin") {
    const r = await reservasTodas();
    const pagos = await pagamentos();
    const nots = await notificacoesDe(sess.email);
    return NextResponse.json({ ...base, utilizadores, sessaoEmail: sess.email, reservas: r.map(acompanha), pagamentos: pagos.map(mapaPagamento), favoritos: await favoritosDe(sess.email), moradas: [], notificacoes: nots, notificacoesNovas: nots.filter((n) => !n.lida).length });
  }
  if (sess.papel === "profissional") {
    const wid = eu?.worker_id != null ? String(eu.worker_id) : null;
    const r = wid ? await reservasDeProfissional(wid) : [];
    // + disponiveis por atribuir (para o painel do profissional)
    const r2 = await reservasTodas(300);
    const nots = await notificacoesDe(sess.email);
    return NextResponse.json({ ...base, utilizadores, sessaoEmail: sess.email, reservas: [...r.map(acompanha), ...r2.filter((x) => x.estado === "por_atribuir").map(acompanha)].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i), pagamentos: [], favoritos: await favoritosDe(sess.email), moradas: [], notificacoes: nots, notificacoesNovas: nots.filter((n) => !n.lida).length });
  }
  const r = await reservasDoCliente(sess.email);
  const pagos = await pagamentos();
  const nots = await notificacoesDe(sess.email);
  return NextResponse.json({ ...base, utilizadores, sessaoEmail: sess.email, reservas: r.map(acompanha), pagamentos: pagos.filter((p) => r.some((x) => x.id === p.reserva_id)).map(mapaPagamento), favoritos: await favoritosDe(sess.email), moradas: await moradasDe(sess.email), notificacoes: nots, notificacoesNovas: nots.filter((n) => !n.lida).length });
}

function semDados() {
  return { utilizadores: [], servicos: [], profissionais: [], reservas: [], pagamentos: [], promos: [], favoritos: [], comissaoPercent: 15, mensagens: [], notificacoes: [], galeria: [], conteudo: null, moradas: [], notificacoesNovas: 0 };
}

function acompanha(x: { id: string } & Record<string, unknown>) {
  return { ...x, historico: [], criadaEm: String(x.criadaEm ?? "") };
}

function mapaPagamento(p: Awaited<ReturnType<typeof pagamentos>>[number]) {
  return { id: p.id, reservaId: p.reserva_id, bruto: p.bruto, taxas: p.taxas, comissao: p.comissao, liquido: p.liquido, estado: p.estado === "reembolsado" ? "reembolsado" : "pago", data: p.data, metodo: p.metodo === "stripe" ? "stripe" : "teste" };
}
