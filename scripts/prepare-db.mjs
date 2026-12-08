// Prepara a base de dados de produção: esquema + sementes de conteúdo
// (idempotente — corre no arranque do container até 30 tentativas de 3 s).
//   DATABASE_URL=postgres://… node scripts/prepare-db.mjs
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("[prepare-db] DATABASE_URL não definida");
  process.exit(1);
}
const c = new pg.Client({ connectionString: url });

try {
  await c.connect();
  await c.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(120) NOT NULL,
      email VARCHAR(160) UNIQUE NOT NULL,
      senha_hash TEXT NOT NULL,
      papel VARCHAR(20) NOT NULL DEFAULT 'cliente',
      telefone VARCHAR(40),
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS workers (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      nome VARCHAR(120) NOT NULL,
      telefone VARCHAR(40),
      zona VARCHAR(80) DEFAULT '',
      estado VARCHAR(20) NOT NULL DEFAULT 'em_analise',
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(80) UNIQUE NOT NULL,
      nome VARCHAR(160) NOT NULL,
      sub VARCHAR(200) DEFAULT '',
      categoria VARCHAR(40) DEFAULT 'domestica',
      preco_cents INTEGER NOT NULL,
      duracao_h INTEGER NOT NULL DEFAULT 3,
      ativo BOOLEAN NOT NULL DEFAULT true,
      opcoes JSONB NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS promos (
      codigo VARCHAR(40) PRIMARY KEY,
      percent INTEGER NOT NULL,
      validade DATE NOT NULL,
      ativo BOOLEAN NOT NULL DEFAULT true,
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS settings (
      chave VARCHAR(60) PRIMARY KEY,
      valor TEXT
    );
    CREATE TABLE IF NOT EXISTS bookings (
      ref VARCHAR(20) PRIMARY KEY,
      cliente_email VARCHAR(160) NOT NULL,
      cliente_nome VARCHAR(120),
      servico_slug VARCHAR(80),
      servico_nome VARCHAR(160),
      data DATE NOT NULL,
      hora VARCHAR(5) NOT NULL,
      morada VARCHAR(300),
      tipo_imovel VARCHAR(40),
      area INTEGER,
      instrucoes VARCHAR(600),
      opcoes JSONB NOT NULL DEFAULT '[]',
      preco_cents INTEGER NOT NULL,
      comissao_cents INTEGER DEFAULT 0,
      profissional_id INTEGER,
      estado VARCHAR(30) NOT NULL DEFAULT 'pendente_pagamento',
      pagamento_estado VARCHAR(20) DEFAULT 'pendente',
      stripe_session_id VARCHAR(255),
      avaliacao_nota INTEGER,
      avaliacao_texto VARCHAR(600),
      recusadas_por JSONB NOT NULL DEFAULT '[]',
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_cli ON bookings (cliente_email);
    CREATE INDEX IF NOT EXISTS idx_bookings_estado ON bookings (estado);
    CREATE INDEX IF NOT EXISTS idx_bookings_prof ON bookings (profissional_id);
    CREATE TABLE IF NOT EXISTS booking_status_history (
      id SERIAL PRIMARY KEY,
      booking_ref VARCHAR(20) NOT NULL,
      de VARCHAR(30),
      para VARCHAR(30) NOT NULL,
      por VARCHAR(160),
      motivo VARCHAR(300),
      criado_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS payments (
      id VARCHAR(24) PRIMARY KEY,
      reserva_id VARCHAR(20) NOT NULL,
      bruto_cents INTEGER NOT NULL,
      taxas_cents INTEGER DEFAULT 0,
      comissao_cents INTEGER DEFAULT 0,
      liquido_cents INTEGER DEFAULT 0,
      estado VARCHAR(20) NOT NULL DEFAULT 'pago',
      data TIMESTAMPTZ DEFAULT NOW(),
      metodo VARCHAR(20)
    );
    CREATE TABLE IF NOT EXISTS favoritos (
      email VARCHAR(160) NOT NULL,
      servico_slug VARCHAR(80) NOT NULL,
      PRIMARY KEY (email, servico_slug)
    );
    CREATE TABLE IF NOT EXISTS mensagens (
      id SERIAL PRIMARY KEY,
      de_papel VARCHAR(20) NOT NULL,
      para_papel VARCHAR(20) NOT NULL,
      texto VARCHAR(1000) NOT NULL,
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS galeria (
      id VARCHAR(12) PRIMARY KEY,
      titulo VARCHAR(160),
      legenda VARCHAR(400),
      imagem VARCHAR(255),
      ordem INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS galeria_comentarios (
      id VARCHAR(12) PRIMARY KEY,
      item_id VARCHAR(12) NOT NULL,
      autor VARCHAR(120),
      texto VARCHAR(500) NOT NULL,
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS addresses (
      id SERIAL PRIMARY KEY,
      email VARCHAR(160) NOT NULL,
      titulo VARCHAR(60) NOT NULL,
      morada VARCHAR(300) NOT NULL,
      tipo_imovel VARCHAR(40) DEFAULT '',
      area INTEGER,
      instrucoes VARCHAR(600) DEFAULT '',
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      para_email VARCHAR(160) NOT NULL,
      texto VARCHAR(300) NOT NULL,
      lida BOOLEAN NOT NULL DEFAULT false,
      criada_em TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // coluna email nas profissionais (para o painel e sincronização) — idempotente
  await c.query('ALTER TABLE workers ADD COLUMN IF NOT EXISTS email VARCHAR(160)');
  await c.query('UPDATE workers w SET email = u.email FROM users u WHERE w.user_id = u.id');
  // apresentação profissional (candidatura /tornar-se-profissional) — idempotente
  await c.query('ALTER TABLE workers ADD COLUMN IF NOT EXISTS apresentacao VARCHAR(1200)');

  // Sementes de conteúdo (idempotentes) — serviços e galeria do catálogo oficial
  const servicos = [
    ["limpeza-domestica", "Limpeza doméstica", "Casas e apartamentos", "domestica", 4500, 3, [{ id: "frigorifico", nome: "Interior do frigorífico", preco: 1500 }, { id: "janelas", nome: "Janelas", preco: 2000 }]],
    ["limpeza-escritorio", "Limpeza de escritório", "Escritórios e lojas", "empresarial", 6000, 3, [{ id: "copa", nome: "Copa e cozinha", preco: 1000 }]],
    ["limpeza-profunda", "Limpeza profunda", "Após obras e mudanças", "profunda", 9500, 6, [{ id: "paredes", nome: "Lavagem de paredes", preco: 3000 }]],
    ["alojamento-local", "Preparação de alojamento local", "Preparação de apartamentos", "alojamento", 5500, 3, [{ id: "roupa", nome: "Lavandaria de roupa de cama", preco: 2000 }]],
  ];
  for (const [slug, nome, sub, cat, preco, dur, opcoes] of servicos) {
    await c.query(
      `INSERT INTO services (slug, nome, sub, categoria, preco_cents, duracao_h, ativo, opcoes)
       VALUES ($1,$2,$3,$4,$5,$6,true,$7::jsonb) ON CONFLICT (slug) DO NOTHING`,
      [slug, nome, sub, cat, preco, dur, JSON.stringify(opcoes)],
    );
  }
  await c.query("INSERT INTO promos (codigo, percent, validade, ativo) VALUES ('BEMVINDO10', 10, '2026-12-31', true) ON CONFLICT (codigo) DO NOTHING");
  await c.query("INSERT INTO settings (chave, valor) VALUES ('comissao_percent', '15') ON CONFLICT (chave) DO NOTHING");

  // Conteúdo do sítio público na base de dados, para a administração poder
  // alterar carrossel, textos, FAQ e contactos em /admin/conteudo. A semente
  // só entra se ainda não existir (ON CONFLICT DO NOTHING).
  const conteudoSemente = {
    slides: [
      { titulo: "Limpeza Profissional", imagem: "/imagens/hero-foto-direita-mockup.jpg", destaque: "com um simples clique!", texto: "Casas, escritórios e muito mais...\ncom qualidade, confiança e preço justo." },
      { titulo: "Limpeza empresarial", imagem: "/imagens/banner-sala-cliente-mockup.jpg", destaque: "sempre cuidada.", texto: "Um espaço de trabalho sempre cuidado.\nCom horários que se adaptam ao seu negócio." },
      { titulo: "Limpeza profunda", imagem: "/imagens/banner-material-limpeza-mockup.jpg", destaque: "do chão ao teto.", texto: "Uma limpeza detalhada, do chão ao teto.\nIdeal após obras e mudanças." },
      { titulo: "Alojamento local", imagem: "/imagens/hero-mulher-limpeza-mockup.jpg", destaque: "com confiança.", texto: "Prepare o próximo hóspede com confiança.\nApartamentos prontos a receber." },
    ],
    passos: [
      { titulo: "Escolher serviço", texto: "Selecione o tipo de limpeza e as opções de que precisa.", icone: "lista" },
      { titulo: "Marcar data", texto: "Escolha um dia e um horário disponíveis.", icone: "calendario" },
      { titulo: "Pagar online", texto: "Pague na plataforma e acompanhe a sua reserva.", icone: "cartao" },
    ],
    beneficios: [
      { titulo: "Marcação em poucos cliques", texto: "Faça o pedido sem telefonemas.", icone: "calendario" },
      { titulo: "Pagamento online", texto: "Pague a reserva diretamente na plataforma.", icone: "cartao" },
      { titulo: "Preço antes de confirmar", texto: "O valor é apresentado antes do pagamento.", icone: "euro" },
      { titulo: "Acompanhe a reserva", texto: "Veja o estado de cada serviço na sua área pessoal.", icone: "relogio" },
    ],
    faq: [
      { pergunta: "Como é calculado o preço?", resposta: "O valor é apresentado antes do pagamento. A política de preços está por confirmar pelo cliente." },
      { pergunta: "Posso cancelar uma reserva?", resposta: "As regras de cancelamento, com prazos e eventual reembolso, estão por confirmar pelo cliente." },
      { pergunta: "Quais formas de pagamento são aceites?", resposta: "O pagamento é feito online na plataforma. Os métodos disponíveis estão por confirmar." },
      { pergunta: "Como me torno profissional?", resposta: "Candidata-se em «Ser profissional» no sítio. A conta fica em análise até à aprovação pela administração." },
    ],
    contactos: { email: "[Email a definir]", telefone: "[Telefone a definir]", morada: "[Morada a definir]" },
  };
  await c.query("INSERT INTO settings (chave, valor) VALUES ('site_conteudo', $1) ON CONFLICT (chave) DO NOTHING", [JSON.stringify(conteudoSemente)]);

  const galeria = [
    ["g1", "Sala de estar", "Limpeza completa de sala com acabamento em madeira.", "/imagens/banner-sala-cliente-mockup.jpg"],
    ["g2", "Profissional em ação", "Luvas e material de uso profissional em cada serviço.", "/imagens/equipa-limpeza-mockup.jpg"],
    ["g3", "Material de limpeza", "Produtos e equipamento preparados para cada serviço.", "/imagens/banner-material-limpeza-mockup.jpg"],
    ["g4", "Cozinha após a limpeza", "Bancadas, fogão e louça impecáveis.", "/imagens/pedido-miniatura-1-mockup.jpg"],
    ["g5", "Janelas brilhantes", "Limpeza de janelas e caixilharias.", "/imagens/pedido-miniatura-2-mockup.jpg"],
    ["g6", "Escritório", "Limpeza empresarial fora do horário de trabalho.", "/imagens/servico-miniatura-1-mockup.jpg"],
  ];
  for (const [i, item] of galeria.entries()) {
    await c.query("INSERT INTO galeria (id, titulo, legenda, imagem, ordem) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING", [...item, i]);
  }

  // Fotos antigas substituídas por novas (mesmos temas): corrige só as linhas que
  // ainda têm os valores originais, sem mexer no que a administração já editou.
  await c.query("UPDATE galeria SET titulo = $1, legenda = $2, imagem = $3 WHERE id = 'g2' AND titulo = 'Equipa em ação' AND imagem = '/imagens/hero-mulher-limpeza-mockup.jpg'", ["Profissional em ação", "Luvas e material de uso profissional em cada serviço.", "/imagens/equipa-limpeza-mockup.jpg"]);
  await c.query("UPDATE galeria SET legenda = $1 WHERE id = 'g4' AND legenda = 'Interior de frigorífico e bancadas.'", ["Bancadas, fogão e louça impecáveis."]);

  // Primeira conta de administração (só se ainda não houver admins)
  const adm = await c.query("SELECT COUNT(*) n FROM users WHERE papel = 'admin'");
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminSenha = process.env.ADMIN_PASSWORD;
  if (!Number(adm.rows[0]?.n) && adminEmail && adminSenha) {
    const bcrypt = (await import('bcryptjs')).default;
    const hash = bcrypt.hashSync(adminSenha, 12);
    await c.query('INSERT INTO users (nome, email, senha_hash, papel) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING', ['Administração', adminEmail.trim().toLowerCase(), hash, 'admin']);
    console.log('[prepare-db] conta de administração criada para ' + adminEmail.trim().toLowerCase());
  }

  console.log("[prepare-db] base pronta");
  process.exit(0);
} catch (e) {
  console.error("[prepare-db] falhou:", e.message);
  process.exit(1);
}
