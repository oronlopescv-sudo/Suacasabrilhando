import "server-only";
import { Pool } from "pg";

// Ligação à base de dados (PostgreSQL do OrsonPainel). Sem DATABASE_URL
// devolvemos NULO e todos os ecrãs dizem com clareza que os dados não estão ligados.

let pool: Pool | null = null;

export function db(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!pool) pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 4000 });
  return pool;
}

/* ── contas ─────────────────────────────────────────────────────────────────── */

export async function utilizadorPorEmail(email: string) {
  const p = db();
  if (!p) return null;
  const r = await p.query('SELECT u.id, u.nome, u.email, u.papel, u.telefone, u.senha_hash, w.id AS worker_id FROM users u LEFT JOIN workers w ON w.user_id = u.id WHERE u.email = $1 LIMIT 1', [email.trim().toLowerCase()]);
  return r.rows[0] ?? null;
}

export async function criarUtilizador(nome: string, email: string, senhaHash: string, papel: string, telefone?: string) {
  const p = db();
  if (!p) return null;
  const r = await p.query('INSERT INTO users (nome, email, senha_hash, papel, telefone) VALUES ($1,$2,$3,$4,$5) RETURNING id', [nome.trim(), email.trim().toLowerCase(), senhaHash, papel, telefone?.trim() || null]);
  return r.rows[0]?.id as number | undefined;
}

export async function listarClientes(): Promise<{ email: string; nome: string; telefone: string }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query("SELECT email, nome, telefone FROM users WHERE papel = 'cliente' ORDER BY nome");
  return r.rows.map((x) => ({ email: String(x.email), nome: String(x.nome), telefone: String(x.telefone ?? '') }));
}

export async function criarFichaProfissional(userId: number, nome: string, telefone: string) {
  const p = db();
  if (!p) return;
  await p.query('INSERT INTO workers (user_id, nome, telefone, estado) VALUES ($1,$2,$3,$4)', [userId, nome.trim(), telefone?.trim() || null, 'em_analise']);
}

export async function atualizarPerfil(email: string, nome: string, telefone: string, extra?: { zona?: string; apresentacao?: string }) {
  const p = db();
  if (!p) return false;
  await p.query('UPDATE users SET nome = $2, telefone = $3 WHERE email = $1', [email.toLowerCase(), nome.trim(), telefone.trim() || null]);
  const extraLimpo = {
    zona: extra?.zona !== undefined ? extra.zona.trim().slice(0, 80) : undefined,
    apresentacao: extra?.apresentacao !== undefined ? extra.apresentacao.trim().slice(0, 1200) : undefined,
  };
  if (extraLimpo.zona !== undefined && extraLimpo.apresentacao !== undefined) {
    await p.query('UPDATE workers SET nome = $2, telefone = $3, zona = $4, apresentacao = $5 WHERE user_id = (SELECT id FROM users WHERE email = $1)',
      [email.toLowerCase(), nome.trim(), telefone.trim() || null, extraLimpo.zona, extraLimpo.apresentacao]);
  } else if (extraLimpo.zona !== undefined) {
    await p.query('UPDATE workers SET nome = $2, telefone = $3, zona = $4 WHERE user_id = (SELECT id FROM users WHERE email = $1)',
      [email.toLowerCase(), nome.trim(), telefone.trim() || null, extraLimpo.zona]);
  } else {
    await p.query('UPDATE workers SET nome = $2, telefone = $3 WHERE user_id = (SELECT id FROM users WHERE email = $1)',
      [email.toLowerCase(), nome.trim(), telefone.trim() || null]);
  }
  return true;
}

/* ── catálogo, promos, definições ───────────────────────────────────────────── */

export type ServicoLinha = {
  slug: string; nome: string; sub: string; categoria: string;
  preco_cents: number; duracao_h: number; ativo: boolean; opcoes: { id: string; nome: string; preco: number }[];
};

export async function servicos(): Promise<ServicoLinha[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT slug, nome, sub, categoria, preco_cents, duracao_h, ativo, opcoes FROM services ORDER BY id');
  return r.rows.map((x) => ({ ...x, preco_cents: Number(x.preco_cents), duracao_h: Number(x.duracao_h), ativo: Boolean(x.ativo), opcoes: safe(x.opcoes) as { id: string; nome: string; preco: number }[] }));
}

export async function guardarServico(slug: string, dados: { nome?: string; precoCents?: number; duracaoH?: number; ativo?: boolean; sub?: string }) {
  const p = db();
  if (!p) return false;
  const sets: string[] = [], vals: unknown[] = [];
  let i = 1;
  if (dados.nome !== undefined) { sets.push(`nome = $${i++}`); vals.push(dados.nome); }
  if (dados.sub !== undefined) { sets.push(`sub = $${i++}`); vals.push(dados.sub); }
  if (dados.precoCents !== undefined) { sets.push(`preco_cents = $${i++}`); vals.push(Math.max(0, Math.round(dados.precoCents))); }
  if (dados.duracaoH !== undefined) { sets.push(`duracao_h = $${i++}`); vals.push(Math.max(1, Math.round(dados.duracaoH))); }
  if (dados.ativo !== undefined) { sets.push(`ativo = $${i++}`); vals.push(Boolean(dados.ativo)); }
  if (!sets.length) return true;
  vals.push(slug);
  await p.query(`UPDATE services SET ${sets.join(', ')} WHERE slug = $${i}`, vals);
  return true;
}

export async function criarServico(nome: string, precoCents: number, duracaoH: number, categoria: string) {
  const p = db();
  if (!p) return null;
  const slug = nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'servico-' + Date.now();
  await p.query('INSERT INTO services (slug, nome, sub, categoria, preco_cents, duracao_h, ativo, opcoes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb) ON CONFLICT (slug) DO NOTHING', [slug, nome.trim(), '', categoria, Math.round(precoCents), duracaoH, true, '[]']);
  return slug;
}

export async function promos() {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT codigo, percent, validade, ativo FROM promos ORDER BY criada_em DESC');
  return r.rows.map((x) => ({ codigo: x.codigo, percent: Number(x.percent), validade: String(x.validade).slice(0, 10), ativo: Boolean(x.ativo) }));
}

export async function criarPromo(codigo: string, percent: number, validade: string) {
  const p = db();
  if (!p) return false;
  await p.query('INSERT INTO promos (codigo, percent, validade, ativo) VALUES ($1,$2,$3,true) ON CONFLICT (codigo) DO NOTHING', [codigo.toUpperCase(), percent, validade]);
  return true;
}
export async function alternarPromo(codigo: string) {
  const p = db();
  if (!p) return;
  await p.query('UPDATE promos SET ativo = NOT ativo WHERE codigo = $1', [codigo]);
}
export async function removerPromo(codigo: string) {
  const p = db();
  if (!p) return;
  await p.query('DELETE FROM promos WHERE codigo = $1', [codigo]);
}
export async function comissao(): Promise<number> {
  const p = db();
  if (!p) return 15;
  const r = await p.query("SELECT valor FROM settings WHERE chave = 'comissao_percent'");
  const n = Number(r.rows[0]?.valor);
  return isFinite(n) && n >= 0 && n <= 50 ? n : 15;
}
export async function definirComissao(percent: number) {
  const p = db();
  if (!p) return;
  const v = Math.min(50, Math.max(0, Math.round(percent)));
  await p.query("INSERT INTO settings (chave, valor) VALUES ('comissao_percent', $1) ON CONFLICT (chave) DO UPDATE SET valor = $1", [String(v)]);
}

/* ── conteúdo do site (carrossel, textos, FAQ e contactos) ─────────────────── */

export async function conteudoDoSite(): Promise<Record<string, unknown> | null> {
  const p = db();
  if (!p) return null;
  const r = await p.query("SELECT valor FROM settings WHERE chave = 'site_conteudo'");
  if (!r.rows[0]?.valor) return null;
  try {
    const j = JSON.parse(String(r.rows[0].valor));
    return j && typeof j === 'object' ? j : null;
  } catch { return null; }
}

export async function gravarConteudoSite(conteudo: Record<string, unknown>): Promise<boolean> {
  const p = db();
  if (!p) return false;
  await p.query("INSERT INTO settings (chave, valor) VALUES ('site_conteudo', $1) ON CONFLICT (chave) DO UPDATE SET valor = $1", [JSON.stringify(conteudo)]);
  return true;
}

/* ── reservas ───────────────────────────────────────────────────────────────── */

export type ReservaLinha = {
  id: string; clienteEmail: string; clienteNome: string; servicoSlug: string; servicoNome: string;
  data: string; hora: string; morada: string; tipoImovel: string; area: number; instrucoes: string;
  opcoes: string[]; precoCents: number; comissaoCents: number; profissionalId: string | null; estado: string;
  avaliacao: { nota: number; comentario: string } | null; stripeSessionId: string | null; pagamentoEstado: string | null;
  recusadasPor: string[]; criadaEm: string; historico: { de: string | null; para: string; quando: string; quem: string }[];
};

// data vem da coluna DATE: pode chegar como Date do driver — usar o dia local
// de sempre (o String(date) dava «Wed Dec 09»).
function dataIso(d: unknown): string {
  if (d instanceof Date) {
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  return String(d ?? "").slice(0, 10);
}

function reservaDeRow(row: Record<string, unknown>): ReservaLinha {
  return {
    id: String(row.ref), clienteEmail: String(row.cliente_email), clienteNome: String(row.cliente_nome ?? ''),
    servicoSlug: String(row.servico_slug), servicoNome: String(row.servico_nome ?? ''),
    data: dataIso(row.data), hora: String(row.hora).slice(0, 5), morada: String(row.morada ?? ''),
    tipoImovel: String(row.tipo_imovel ?? ''), area: Number(row.area ?? 0), instrucoes: String(row.instrucoes ?? ''),
    opcoes: safe(row.opcoes).map(String), precoCents: Number(row.preco_cents ?? 0), comissaoCents: Number(row.comissao_cents ?? 0),
    profissionalId: row.profissional_id == null ? null : String(row.profissional_id), estado: String(row.estado),
    avaliacao: row.avaliacao_nota == null ? null : { nota: Number(row.avaliacao_nota), comentario: String(row.avaliacao_texto ?? '') },
    stripeSessionId: row.stripe_session_id == null ? null : String(row.stripe_session_id),
    pagamentoEstado: row.pagamento_estado == null ? null : String(row.pagamento_estado),
    recusadasPor: safe(row.recusadas_por).map(String), criadaEm: new Date(String(row.criada_em)).toISOString(), historico: [],
  };
}

const COLS = 'ref, cliente_email, cliente_nome, servico_slug, servico_nome, data, hora, morada, tipo_imovel, area, instrucoes, opcoes, preco_cents, comissao_cents, profissional_id, estado, avaliacao_nota, avaliacao_texto, stripe_session_id, pagamento_estado, recusadas_por, criada_em';

export async function reservasDoCliente(email: string): Promise<ReservaLinha[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query(`SELECT ${COLS} FROM bookings WHERE cliente_email = $1 ORDER BY criada_em DESC`, [email.toLowerCase()]);
  return r.rows.map(reservaDeRow);
}

export async function reservasTodas(limite = 300): Promise<ReservaLinha[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query(`SELECT ${COLS} FROM bookings ORDER BY criada_em DESC LIMIT $1`, [limite]);
  return r.rows.map(reservaDeRow);
}

export async function reservasDeProfissional(workerId: string): Promise<ReservaLinha[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query(`SELECT ${COLS} FROM bookings WHERE profissional_id = $1 ORDER BY criada_em DESC`, [workerId]);
  return r.rows.map(reservaDeRow);
}

export async function reservaPorRef(ref: string): Promise<ReservaLinha | null> {
  const p = db();
  if (!p) return null;
  const r = await p.query(`SELECT ${COLS} FROM bookings WHERE ref = $1`, [ref]);
  return r.rows[0] ? reservaDeRow(r.rows[0]) : null;
}

export async function criarReserva(dados: {
  ref: string; clienteEmail: string; clienteNome: string; servicoSlug: string; servicoNome: string;
  data: string; hora: string; morada: string; tipoImovel: string; area: number | null; instrucoes: string | null;
  opcoesIds: string[]; precoCents: number; estado: string; stripeSessionId?: string | null;
}) {
  const p = db();
  if (!p) return { ligado: false, ref: dados.ref } as const;
  const pctComissao = await comissao();
  const comissaoCents = Math.round((dados.precoCents * pctComissao) / 100);
  await p.query(
    `INSERT INTO bookings (ref, cliente_email, cliente_nome, servico_slug, servico_nome, data, hora, morada,
      tipo_imovel, area, instrucoes, opcoes, preco_cents, comissao_cents, profissional_id, estado, pagamento_estado, stripe_session_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NULL,$15,$16,$17)`,
    [dados.ref, dados.clienteEmail, dados.clienteNome, dados.servicoSlug, dados.servicoNome, dados.data, dados.hora,
      dados.morada, dados.tipoImovel, dados.area, dados.instrucoes, JSON.stringify(dados.opcoesIds ?? []),
      dados.precoCents, comissaoCents, dados.estado, dados.estado === 'por_atribuir' ? 'pago' : 'pendente', dados.stripeSessionId ?? null],
  );
  await historiografar(dados.ref, null, dados.estado, dados.clienteEmail, 'Reserva criada');
  return { ligado: true, ref: dados.ref, comissaoCents } as const;
}

export async function historiografar(ref: string, de: string | null, para: string, por: string | null, motivo?: string) {
  const p = db();
  if (!p) return;
  await p.query('INSERT INTO booking_status_history (booking_ref, de, para, por, motivo) VALUES ($1,$2,$3,$4,$5)', [ref, de, para, por, motivo ?? null]);
}

export async function historicoDe(ref: string) {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT de, para, por, criado_em FROM booking_status_history WHERE booking_ref = $1 ORDER BY criado_em', [ref]);
  return r.rows.map((x) => ({ de: x.de ?? null, para: String(x.para), quando: new Date(x.criado_em).toISOString(), quem: x.por ?? 'sistema' }));
}

export async function mudarEstado(ref: string, de: string, para: string, quem: string, motivo?: string) {
  const p = db();
  if (!p) return false;
  const r = await p.query('UPDATE bookings SET estado = $2 WHERE ref = $1 AND estado = $3', [ref, para, de]);
  if (!r.rowCount) return false;
  await historiografar(ref, de, para, quem, motivo);
  return true;
}

/* ── avaliação, recusas, favoritos, mensagens, pagamentos, galeria ─────────── */

export async function avaliar(ref: string, nota: number, comentario: string, email: string) {
  const p = db();
  if (!p) return false;
  const r = await p.query("UPDATE bookings SET avaliacao_nota = $2, avaliacao_texto = $3 WHERE ref = $1 AND estado = 'concluido' AND cliente_email = $4 AND avaliacao_nota IS NULL", [ref, Math.min(5, Math.max(1, Math.round(nota))), comentario.trim().slice(0, 600), email.toLowerCase()]);
  return !!(r.rowCount);
}

export async function mediaProfissional(workerId: string): Promise<number> {
  const p = db();
  if (!p) return 0;
  const r = await p.query('SELECT AVG(avaliacao_nota) m FROM bookings WHERE profissional_id = $1 AND avaliacao_nota IS NOT NULL', [workerId]);
  const m = Number(r.rows[0]?.m);
  return isFinite(m) ? Math.round(m * 10) / 10 : 0;
}

// Testemunhos públicos do sítio: só avaliações REAIS de clientes (NADA DEMO).
export async function avaliacoesPublicas(): Promise<{ nome: string; nota: number; comentario: string; quando: string }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query("SELECT cliente_nome, avaliacao_nota, avaliacao_texto, criada_em FROM bookings WHERE avaliacao_nota IS NOT NULL AND estado = 'concluido' ORDER BY criada_em DESC LIMIT 8");
  return r.rows.map((x) => ({ nome: String(x.cliente_nome ?? "Cliente"), nota: Math.min(5, Math.max(1, Number(x.avaliacao_nota))), comentario: String(x.avaliacao_texto ?? ""), quando: new Date(String(x.criada_em)).toISOString() }));
}

export async function recusar(ref: string, workerId: string) {
  const p = db();
  if (!p) return false;
  const r = await p.query('UPDATE bookings SET recusadas_por = COALESCE(recusadas_por, $2::jsonb) || $3::jsonb WHERE ref = $1 RETURNING recusadas_por', [ref, '[]' as string, JSON.stringify([workerId])]);
  void r;
  await historiografar(ref, null, 'recusa_' + workerId, workerId, 'Profissional recusou');
  return true;
}

export async function favoritosDe(email: string): Promise<string[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT servico_slug FROM favoritos WHERE email = $1', [email.toLowerCase()]);
  return r.rows.map((x) => String(x.servico_slug));
}
export async function alternarFavorito(email: string, slug: string) {
  const p = db();
  if (!p) return;
  const r = await p.query('SELECT 1 FROM favoritos WHERE email = $1 AND servico_slug = $2', [email.toLowerCase(), slug]);
  if (r.rowCount) await p.query('DELETE FROM favoritos WHERE email = $1 AND servico_slug = $2', [email.toLowerCase(), slug]);
  else await p.query('INSERT INTO favoritos (email, servico_slug) VALUES ($1,$2) ON CONFLICT DO NOTHING', [email.toLowerCase(), slug]);
}

export async function mensagens(): Promise<{ id: string; de_papel: string; para_papel: string; texto: string; criada_em: string }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, de_papel, para_papel, texto, criada_em FROM mensagens ORDER BY criada_em DESC LIMIT 60');
  return r.rows.map((x) => ({ id: String(x.id), de_papel: String(x.de_papel), para_papel: String(x.para_papel), texto: String(x.texto), criada_em: new Date(String(x.criada_em)).toISOString() }));
}
export async function enviarMensagem(texto: string, dePapel: string, paraPapel: string): Promise<boolean> {
  const p = db();
  if (!p) return false;
  await p.query('INSERT INTO mensagens (de_papel, para_papel, texto) VALUES ($1,$2,$3)', [dePapel, paraPapel, texto.trim().slice(0, 1000)]);
  return true;
}

export async function pagamentos(): Promise<{ id: string; reserva_id: string; bruto: number; taxas: number; comissao: number; liquido: number; estado: string; data: string; metodo: string | null }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, reserva_id, bruto_cents, taxas_cents, comissao_cents, liquido_cents, estado, data, metodo FROM payments ORDER BY data DESC LIMIT 200');
  return r.rows.map((x) => ({ id: String(x.id), reserva_id: String(x.reserva_id), bruto: Number(x.bruto_cents), taxas: Number(x.taxas_cents), comissao: Number(x.comissao_cents), liquido: Number(x.liquido_cents), estado: String(x.estado), data: new Date(x.data).toISOString(), metodo: x.metodo ?? null }));
}

export async function registarPagamento(dados: { id: string; reservaRef: string; brutoCents: number; estado: string; metodo: string }) {
  const p = db();
  if (!p) return;
  const comissaoCents = Math.round((dados.brutoCents * (await comissao())) / 100);
  const taxas = Math.round(dados.brutoCents * 0.015) + 25;
  await p.query('INSERT INTO payments (id, reserva_id, bruto_cents, taxas_cents, comissao_cents, liquido_cents, estado, metodo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING',
    [dados.id, dados.reservaRef, dados.brutoCents, taxas, comissaoCents, dados.brutoCents - comissaoCents - taxas, dados.estado, dados.metodo]);
}

export async function reembolsar(pagamentoId: string) {
  const p = db();
  if (!p) return false;
  const r = await p.query("UPDATE payments SET estado = 'reembolsado' WHERE id = $1 AND estado = 'pago' RETURNING reserva_id", [pagamentoId]);
  return !!(r.rows[0]);
}

export async function profissionais(): Promise<{ id: string; nome: string; email: string; telefone: string; zona: string; apresentacao: string; estado: string; avaliacao: number }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, nome, email, telefone, zona, COALESCE(apresentacao, \'\') AS apresentacao, estado FROM workers ORDER BY id');
  const saida = [];
  for (const w of r.rows) saida.push({ id: String(w.id), nome: String(w.nome), email: String(w.email ?? ''), telefone: String(w.telefone ?? ''), zona: String(w.zona ?? ''), apresentacao: String(w.apresentacao ?? ''), estado: String(w.estado), avaliacao: await mediaProfissional(String(w.id)) });
  return saida;
}
export async function mudarProfissional(id: string, estado: string) {
  const p = db();
  if (!p) return false;
  const VALIDOS = ['em_analise', 'aprovada', 'suspensa', 'recusada'];
  if (!VALIDOS.includes(estado)) return false;
  const r = await p.query('UPDATE workers SET estado = $2 WHERE id = $1', [id, estado]);
  return !!(r.rowCount);
}

export async function galeria(): Promise<{ id: string; titulo: string; legenda: string; imagem: string; comentarios: { id: string; autor: string; texto: string; quando: string }[] }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, titulo, legenda, imagem, ordem FROM galeria ORDER BY ordem');
  const c = await p.query('SELECT id, item_id, autor, texto, criada_em FROM galeria_comentarios ORDER BY criada_em');
  return r.rows.map((x) => ({
    id: String(x.id), titulo: String(x.titulo), legenda: String(x.legenda ?? ''), imagem: String(x.imagem),
    comentarios: c.rows.filter((y) => y.item_id === x.id).map((y) => ({ id: String(y.id), autor: String(y.autor), texto: String(y.texto), quando: new Date(y.criada_em).toISOString() })),
  }));
}
export async function comentarGaleria(itemId: string, autor: string, texto: string) {
  const p = db();
  if (!p) return false;
  await p.query('INSERT INTO galeria_comentarios (item_id, autor, texto) VALUES ($1,$2,$3)', [itemId, autor.trim(), texto.trim().slice(0, 500)]);
  return true;
}
export async function apagarComentario(itemId: string, comentarioId: string) {
  const p = db();
  if (!p) return false;
  const r = await p.query('DELETE FROM galeria_comentarios WHERE item_id = $1 AND id = $2', [itemId, comentarioId]);
  return !!(r.rowCount);
}

function safe(v: unknown): unknown[] {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') { try { const j = JSON.parse(v); return Array.isArray(j) ? j : []; } catch { return []; } }
  return [];
}

export async function reservaPorPagamento(sessionId: string) {
  const p = db();
  if (!p) return null;
  const r = await p.query('SELECT ref, estado, pagamento_estado FROM bookings WHERE stripe_session_id = $1 LIMIT 1', [sessionId]);
  return r.rows[0] ?? null;
}

/* ── moradas guardadas do cliente ──────────────────────────────────────────── */

export async function moradasDe(email: string): Promise<{ id: string; titulo: string; morada: string; tipoImovel: string; area: number | null; instrucoes: string }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, titulo, morada, tipo_imovel, area, instrucoes FROM addresses WHERE email = $1 ORDER BY id DESC', [email.toLowerCase()]);
  return r.rows.map((x) => ({ id: String(x.id), titulo: String(x.titulo), morada: String(x.morada), tipoImovel: String(x.tipo_imovel ?? ''), area: x.area == null ? null : Number(x.area), instrucoes: String(x.instrucoes ?? '') }));
}

export async function criarMorada(email: string, dados: { titulo: string; morada: string; tipoImovel?: string; area?: number | null; instrucoes?: string }): Promise<string | null> {
  const p = db();
  if (!p) return null;
  const r = await p.query(
    'INSERT INTO addresses (email, titulo, morada, tipo_imovel, area, instrucoes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
    [email.toLowerCase(), dados.titulo.trim().slice(0, 60), dados.morada.trim().slice(0, 300), (dados.tipoImovel || '').slice(0, 40), dados.area == null ? null : Math.round(dados.area), (dados.instrucoes || '').slice(0, 600)],
  );
  return r.rows[0] ? String(r.rows[0].id) : null;
}

export async function apagarMorada(email: string, id: string): Promise<boolean> {
  const p = db();
  if (!p) return false;
  const r = await p.query('DELETE FROM addresses WHERE email = $1 AND id = $2', [email.toLowerCase(), id]);
  return !!(r.rowCount);
}

/* ── notificações (sino dos painéis) ───────────────────────────────────────── */

async function emailsDaAdministracao(): Promise<string[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query("SELECT email FROM users WHERE papel = 'admin'");
  return r.rows.map((x) => String(x.email));
}

export async function notificarPara(email: string, texto: string) {
  const p = db();
  if (!p) return;
  await p.query('INSERT INTO notifications (para_email, texto, lida) VALUES ($1,$2,false)', [email.toLowerCase(), texto.trim().slice(0, 300)]);
}

export async function notificarAdministracao(emailRemetente: string, texto: string) {
  const p = db();
  if (!p) return;
  for (const e of await emailsDaAdministracao()) {
    if (e.toLowerCase() === emailRemetente.toLowerCase()) continue;
    await notificarPara(e, texto);
  }
}

export async function notificacoesDe(email: string): Promise<{ id: string; texto: string; lida: boolean; quando: string }[]> {
  const p = db();
  if (!p) return [];
  const r = await p.query('SELECT id, texto, lida, criada_em FROM notifications WHERE para_email = $1 ORDER BY criada_em DESC LIMIT 25', [email.toLowerCase()]);
  return r.rows.map((x) => ({ id: String(x.id), texto: String(x.texto), lida: Boolean(x.lida), quando: new Date(x.criada_em).toISOString() }));
}

export async function marcarNotificacoesLidas(email: string) {
  const p = db();
  if (!p) return;
  await p.query('UPDATE notifications SET lida = true WHERE para_email = $1 AND lida = false', [email.toLowerCase()]);
}

export async function fecharPagamento(sessionId: string) {
  const p = db();
  if (!p) return null;
  const r = await p.query(
    `UPDATE bookings SET estado = 'por_atribuir', pagamento_estado = 'pago'
     WHERE stripe_session_id = $1 AND estado = 'pendente_pagamento' RETURNING ref`,
    [sessionId],
  );
  if (r.rows[0]) await historiografar(r.rows[0].ref, 'pendente_pagamento', 'por_atribuir', 'stripe', 'Pagamento confirmado (sessão verificada no servidor)');
  return (r.rows[0]?.ref as string) ?? null;
}
