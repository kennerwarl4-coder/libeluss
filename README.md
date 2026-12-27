# Libeluss

Sistema para tocar uma operação de ofertas low ticket: o que fazer hoje, em que etapa está cada oferta, quanto entrou, quanto pode ser gasto em teste e quando parar. Tem um dono só e guarda os dados no Supabase de quem instala.

- **Hoje:** alertas, números de ontem, até 3 entregas e fechamento do dia.
- **Ofertas:** da ideia à oferta validada, com condições para avançar e limites por etapa.
- **Finanças:** caixa, resultado, movimentações e testes, com orçamento e regra gravados antes do gasto.
- **Planejamento:** semana, metas, marcos e revisão semanal.

O dia a dia está explicado em [COMO-USAR.md](COMO-USAR.md).

## Instalar

Você precisa do Node, do Git e de um projeto vazio no [Supabase](https://supabase.com).

1. Baixe o código e rode `npm install`.
2. Rode `npx supabase login`, `npx supabase init`, `npx supabase link` e `npx supabase db push`. Isso cria as tabelas.
3. Copie `.env.example` para `.env.local` e preencha a URL e a chave **pública** do projeto. A chave secreta não é usada.
4. No Supabase, em Authentication, URL Configuration, coloque `http://localhost:5173` em Site URL.
5. Rode `npm run dev`, abra http://localhost:5173 e crie a conta. A primeira conta a entrar vira a dona; as outras são recusadas pelo banco.

Para publicar em outro endereço, troque o endereço do Supabase em `vercel.json` (Vercel) ou `public/_headers` (Cloudflare) pelo do seu projeto.

## Experimentar sem Supabase

Rode `npm run teste` e abra http://localhost:5174. Entre com qualquer e-mail e a senha `teste`. Os dados somem ao encerrar.

## Verificar

`npm run tipos`, `npm run lint`, `npm run test`, `npm run test:banco` e `npm run test:tela` (este usa o Chrome instalado).

Feito com React, TypeScript, Vite, Tailwind e Supabase. As fórmulas de dinheiro ficam no banco, em `supabase/migrations`.
