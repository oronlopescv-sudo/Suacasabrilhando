# SUA CASA BRILHANDO — Site (Next.js 16)

Fase 1+ com base de dados PostgreSQL: contas reais (cliente/profissional/admin), catálogo, reservas com histórico de estados, pagamentos Stripe em modo teste, avaliações, promos e comentários. Nada fica em dados de demonstração.

## Instruções

Requisitos: Node.js 20 ou superior, npm.

```bash
cp .env.example .env  # e preenche DATABASE_URL + APP_SECRET
npm install          # instalar dependências
npm run dev          # desenvolvimento em http://localhost:3000
npm run build        # gerar a versão de produção
npm start            # correr a versão de produção (depois de build)
npx tsc --noEmit     # verificar tipos
```

## Estrutura

- `src/app/layout.tsx` e `globals.css`: fontes e cores da marca (`@theme`).
- `src/lib/demo.ts`: categorias e slides (dados DEMO, editáveis).
- `src/components/SiteHeader.tsx`: cabeçalho público.
- `src/components/HeroCarousel.tsx`: carrossel (anterior/seguinte, indicadores, automático, pausa ao passar o rato).
- `src/components/CategoriasCards.tsx`: 4 cartões de categoria.
- `src/components/PanelShell.tsx`: layout comum dos painéis (menu lateral + cabeçalho).
- `src/app/page.tsx`: página inicial. `src/app/conta/`, `src/app/profissional/`, `src/app/admin/`: painéis.

## Fotografias

As fotos são caixas com o texto «[Foto ...]». Para as substituir:
1. Colocar as imagens em `public/imagens/`.
2. No `HeroCarousel.tsx`, trocar o `div` de foto por `<Image src="/imagens/..." fill alt="..." />` (componente `next/image`).

## Comparação com o mockup

| Ecrã | Estado | Falta |
|---|---|---|
| Cabeçalho público | Igual (cores, menu, botões Entrar/Registar) | Menu compacto em telemóvel |
| Hero + carrossel | Igual em layout e texto | Fotos reais; o mockup tem a foto a ocupar o lado direito |
| 4 cartões de categoria | Igual (cores e textos) | Ícones da imagem original |
| Painel do cliente | Igual em layout, KPIs e pedidos | Ligação a dados reais |
| Painel da profissional | Igual em layout | Ligação a dados reais; o mockup diz «Empregada» |
| Painel admin | Igual em layout, KPIs, tabela, gráfico e botões | Gráfico com dados reais |

Ainda por fazer no site público: secções «Como funciona», benefícios, testemunhos, FAQ e rodapé.
Os links para páginas que não existem (ex.: /servicos, /conta/novo-pedido) dão erro 404 até serem criados.

## Próximos passos

1. Completar o site público (secções abaixo do carrossel, rodapé).
2. Adicionar fotografias reais.
3. Ligar a Prisma + PostgreSQL e a autenticação (ver o prompt em `Sua_Casa_Brilhando_Fotos_e_Prompt.pdf`).

## Pagamento online (Stripe Checkout)

1. Crie uma conta em https://dashboard.stripe.com e, em modo de teste, copie a chave secreta (`sk_test_...`).
2. Crie `.env.local` a partir de `.env.example` e preencha `STRIPE_SECRET_KEY` e `NEXT_PUBLIC_SITE_URL`.
3. Reinicie o servidor (`npm run dev` ou `npm run build && npm start`).
4. No passo "Pagamento" do novo pedido, o botão "Pagar online com cartão (Stripe)" cria a sessão no servidor
   (`/api/stripe/checkout`), redireciona para o checkout e, ao regressar, confirma o pagamento
   (`/api/stripe/sessao`) e cria a reserva.

Cartão de teste do Stripe: `4242 4242 4242 4242`, qualquer data futura e qualquer CVC.

Limitações conhecidas antes de produção:
- A confirmação depende do regresso do cliente ao site. Para robustez, implemente um webhook
  (`checkout.session.completed`) com verificação de assinatura.
- O horário é verificado no navegador. Com base de dados, a ocupação deve ser verificada no servidor
  antes de criar a sessão e de confirmar a reserva.
- As reservas e os pagamentos continuam guardados no navegador até existir backend.
