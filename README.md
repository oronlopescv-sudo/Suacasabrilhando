# SUA CASA BRILHANDO - Site (Next.js)

Versão 0.1: desenho de referência do mockup. Ainda não tem base de dados, autenticação nem pagamentos.

## Instruções

Requisitos: Node.js 20 ou superior, npm.

```bash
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
