// Conteúdo do site público (secções de apresentação, FAQ e contactos).
// Os padrões servem de fallback: o sítio mostra o valor guardado na base de
// dados quando o administrador já editou /admin/conteudo, e estes valores
// enquanto não o fez (e em ecrãs sem ligação ao servidor).
export type SlideConteudo = { titulo: string; imagem: string; destaque: string; texto: string };
export type PassoConteudo = { titulo: string; texto: string; icone: string };
export type BeneficioConteudo = { titulo: string; texto: string; icone: string };
export type PerguntaConteudo = { pergunta: string; resposta: string };
export type ContactosConteudo = { email: string; telefone: string; morada: string };

export type ConteudoSite = {
  slides: SlideConteudo[];
  passos: PassoConteudo[];
  beneficios: BeneficioConteudo[];
  faq: PerguntaConteudo[];
  contactos: ContactosConteudo;
};
export const categorias = [
  { slug: "domestica", titulo: "Limpeza doméstica", sub: "Casas e apartamentos", cor: "bg-gradient-to-br from-[#2aa0f0] to-[#1270c4]", icone: "casa" },
  { slug: "empresarial", titulo: "Limpeza empresarial", sub: "Escritórios e lojas", cor: "bg-gradient-to-br from-[#3ed57c] to-[#1fa957]", icone: "edificio" },
  { slug: "profunda", titulo: "Limpeza profunda", sub: "Após obras e mudanças", cor: "bg-gradient-to-br from-[#ff9a72] to-[#f26e47]", icone: "vassoura" },
  { slug: "alojamento", titulo: "Alojamento local", sub: "Preparação de apartamentos", cor: "bg-gradient-to-br from-[#9a6bf0] to-[#7044d6]", icone: "cama" },
] as const;

export const slides = [
  { titulo: "Limpeza Profissional", imagem: "/imagens/hero-foto-direita-mockup.jpg", destaque: "com um simples clique!", texto: "Casas, escritórios e muito mais...\ncom qualidade, confiança e preço justo." },
  { titulo: "Limpeza empresarial", imagem: "/imagens/banner-sala-cliente-mockup.jpg", destaque: "sempre cuidada.", texto: "Um espaço de trabalho sempre cuidado.\nCom horários que se adaptam ao seu negócio." },
  { titulo: "Limpeza profunda", imagem: "/imagens/banner-material-limpeza-mockup.jpg", destaque: "do chão ao teto.", texto: "Uma limpeza detalhada, do chão ao teto.\nIdeal após obras e mudanças." },
  { titulo: "Alojamento local", imagem: "/imagens/hero-mulher-limpeza-mockup.jpg", destaque: "com confiança.", texto: "Prepare o próximo hóspede com confiança.\nApartamentos prontos a receber." },
] as const;

export const passos = [
  { titulo: "Escolher serviço", texto: "Selecione o tipo de limpeza e as opções de que precisa.", icone: "lista" },
  { titulo: "Marcar data", texto: "Escolha um dia e um horário disponíveis.", icone: "calendario" },
  { titulo: "Pagar online", texto: "Pague na plataforma e acompanhe a sua reserva.", icone: "cartao" },
] as const;

export const beneficios = [
  { titulo: "Marcação em poucos cliques", texto: "Faça o pedido sem telefonemas.", icone: "calendario" },
  { titulo: "Pagamento online", texto: "Pague a reserva diretamente na plataforma.", icone: "cartao" },
  { titulo: "Preço antes de confirmar", texto: "O valor é apresentado antes do pagamento.", icone: "euro" },
  { titulo: "Acompanhe a reserva", texto: "Veja o estado de cada serviço na sua área pessoal.", icone: "relogio" },
] as const;

export const faq = [
  { pergunta: "Como é calculado o preço?", resposta: "O valor é apresentado antes do pagamento. A política de preços está por confirmar pelo cliente." },
  { pergunta: "Posso cancelar uma reserva?", resposta: "As regras de cancelamento, com prazos e eventual reembolso, estão por confirmar pelo cliente." },
  { pergunta: "Quais formas de pagamento são aceites?", resposta: "O pagamento é feito online na plataforma. Os métodos disponíveis estão por confirmar." },
  { pergunta: "Como me torno profissional?", resposta: "Candidate-se em «Ser profissional» no sítio. A conta fica em análise até à aprovação pela administração." },
] as const;

export const contactos = {
  email: "[Email a definir]",
  telefone: "[Telefone a definir]",
  morada: "[Morada a definir]",
} as const;

// Padrão completo (o que o ficheiro define a partir das listas em cima).
export const CONTEUDO_PADRAO: ConteudoSite = {
  slides: slides.map((s) => ({ ...s })),
  passos: passos.map((p) => ({ ...p })),
  beneficios: beneficios.map((b) => ({ ...b })),
  faq: faq.map((f) => ({ ...f })),
  contactos: { ...contactos },
};
