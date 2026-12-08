import type { MenuItem } from "@/components/PanelShell";

export const menuProfissional: MenuItem[] = [
  { href: "/profissional", label: "Painel Principal", icone: "casa" },
  { href: "/profissional/servicos", label: "Meus Serviços", icone: "lista" },
  { href: "/profissional/perfil", label: "Meu Perfil", icone: "utilizador" },
  { href: "/profissional/ganhos", label: "Ganhos", icone: "euro" },
  { href: "/profissional/calendario", label: "Calendário", icone: "calendario" },
  { href: "/profissional/mensagens", label: "Mensagens", icone: "mensagem" },
];

export const menuAdmin: MenuItem[] = [
  { href: "/admin", label: "Dashboard", icone: "grafico" },
  { href: "/admin/reservas", label: "Reservas", icone: "calendario" },
  { href: "/admin/clientes", label: "Clientes", icone: "utilizadores" },
  { href: "/admin/profissionais", label: "Empregadas", icone: "maleta" },
  { href: "/admin/servicos", label: "Serviços", icone: "lista" },
  { href: "/admin/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/admin/promocoes", label: "Promoções", icone: "etiqueta" },
  { href: "/admin/galeria", label: "Galeria", icone: "mensagem" },
  { href: "/admin/conteudo", label: "Conteúdo", icone: "casaLimpa" },
  { href: "/admin/mensagens", label: "Mensagens", icone: "email" },
  { href: "/admin/relatorios", label: "Relatórios", icone: "ficheiro" },
  { href: "/admin/definicoes", label: "Definições", icone: "definicoes" },
];

export const menuCliente: MenuItem[] = [
  { href: "/conta", label: "Painel Principal", icone: "casa" },
  { href: "/conta/pedidos", label: "Meus Pedidos", icone: "lista" },
  { href: "/conta/favoritos", label: "Favoritos", icone: "coracao" },
  { href: "/conta/moradas", label: "Moradas", icone: "localizacao" },
  { href: "/conta/mensagens", label: "Mensagens", icone: "email" },
  { href: "/conta/pagamentos", label: "Pagamentos", icone: "cartao" },
  { href: "/conta/avaliacoes", label: "Avaliações", icone: "estrela" },
  { href: "/conta/perfil", label: "Perfil", icone: "utilizador" },
];
