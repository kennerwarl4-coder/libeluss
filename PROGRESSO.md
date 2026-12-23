# Progresso

## Onde estamos

Bloco 0 aprovado em 23/12/2026. Bloco 1 (ofertas): telas prontas e testadas **no banco de teste local**.
**Falta ligar o Supabase real e o Eduardo aprovar a demonstração.** O Bloco 2 não começou.

## Feito

- Node e Git instalados no computador; projeto criado com tipos estritos, lint e testes.
- SQL extraído do PROMPT.md, sem alteração. As 42 regras passam no PGlite.
- Cores, fontes, folhas (lisa, pautada, quadriculada), ícones e modo legível.
- Componentes: botão, campos, dinheiro, seleção, abas, lista, etiqueta, tabela, barra, diálogo, dica de cálculo, aviso, carregando e vazio.
- Página `/estilo`, só em desenvolvimento.
- Bloco 1: entrar e sair, moldura, Lista, Esteira, Oportunidades, página da oferta (Resumo, Estratégia, Composição, Produção, Diário), portão, limites, exceções, voltar, pausar, arquivar, descartar, reativar e "anotar".

## Falta

- Bloco 1, com o Eduardo (seção 16, passos 1 a 5): criar o projeto no Supabase, criar o usuário, ligar, aprovar o envio das migrações, preencher `.env.local`.
- Depois da ligação: gerar `src/lib/database.types.ts` e trocar os tipos escritos à mão em `src/lib/domain.ts`.
- Blocos 2 a 4 da seção 18 do PROMPT.md.

## Decisões

- `design/referencias` veio vazia. O visual foi feito pela seção 9 e pelo código do Libellus que está neste computador (cores, pauta, furos, abas, barra lateral). Nada foi copiado de lá.
- `lib/money.ts` foi adiantado do Bloco 2, porque o campo de dinheiro depende dele.
- O PROMPT.md diz que "dois pontos" dão erro. `1.2.3` dá erro, mas `1.234.567,89` é aceito: é assim que o próprio campo mostra valores acima de um milhão.
- Soma que começa com sinal de menos (`-10+5`) é recusada, por ser ambígua.
- Botão principal com o mouse em cima fica claro, porque a regra pede `--paper-mark` e proíbe cores novas.
- Imports usam o atalho `@/` para a pasta `src`.
- O banco de teste local (`scripts/banco-teste.mjs`) roda as migrações reais e imita só o que o sistema usa do Supabase. Não testa o Supabase de verdade.
- A barra mostra só telas que existem. A raiz abre Ofertas até a tela Hoje existir, no Bloco 3.
- "Abrir teste" aparece desligado até o Bloco 2.
- Itens da composição são editados em um diálogo, não na própria linha.
- O menu "Mais" usa o DropdownMenu do Radix, que não está na lista de componentes do PROMPT.md.
- Tempo real e arquivos do supabase-js são trocados por peças vazias no `vite.config.ts`. O sistema não usa os dois, e sem isso o carregamento passava da meta de 180 KB.
- Os testes de tela usam o Chrome já instalado.

## Problemas conhecidos

- Os algarismos da Caveat não têm largura idêntica, como diz o PROMPT.md: variam até 2,5%, ou 0,6 px na tabela. As colunas ficam alinhadas a olho. Na Kalam a variação passa de 6 px.
- O aviso (sonner) cria estilos ao rodar. Conferir isso ao montar a `Content-Security-Policy` no Bloco 4.
- O arquivo inicial tem 157 KB comprimidos. Somando os arquivos da própria tela, abrir Ofertas baixa cerca de 200 KB.
- Neste Windows, `npm` pode ser bloqueado no PowerShell. Use `npm.cmd`.

## Como rodar

- Abrir: `npm.cmd run dev` e depois http://localhost:5173/estilo
- Abrir com o banco de teste: `npm.cmd run teste` e depois http://localhost:5174 (qualquer e-mail, senha `teste`; tudo some ao encerrar)
- Verificar: `npm.cmd run tipos`, `lint`, `test`, `test:banco` e `test:tela`

## Ideias fora do escopo

Nenhuma.
