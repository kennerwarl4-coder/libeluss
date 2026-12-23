# Progresso

## Onde estamos

Bloco 0 (fundação) construído em 23/12/2026. **Aguardando o Eduardo aprovar o visual em `/estilo`.** O Bloco 1 não começou.

## Feito

- Node e Git instalados no computador; projeto criado com tipos estritos, lint e testes.
- SQL extraído do PROMPT.md, sem alteração. As 42 regras passam no PGlite.
- Cores, fontes, folhas (lisa, pautada, quadriculada), ícones e modo legível.
- Componentes: botão, campos, dinheiro, seleção, abas, lista, etiqueta, tabela, barra, diálogo, dica de cálculo, aviso, carregando e vazio.
- Página `/estilo`, só em desenvolvimento.

## Falta

- Telas do Libellus em `design/referencias` e a comparação lado a lado com elas.
- Blocos 1 a 4 da seção 18 do PROMPT.md.

## Decisões

- `design/referencias` veio vazia. O visual foi feito pela seção 9 e pelo código do Libellus que está neste computador (cores, pauta, furos, abas, barra lateral). Nada foi copiado de lá.
- `lib/money.ts` foi adiantado do Bloco 2, porque o campo de dinheiro depende dele.
- O PROMPT.md diz que "dois pontos" dão erro. `1.2.3` dá erro, mas `1.234.567,89` é aceito: é assim que o próprio campo mostra valores acima de um milhão.
- Soma que começa com sinal de menos (`-10+5`) é recusada, por ser ambígua.
- Botão principal com o mouse em cima fica claro, porque a regra pede `--paper-mark` e proíbe cores novas.
- Imports usam o atalho `@/` para a pasta `src`.
- TanStack Query e supabase-js entram no Bloco 1, quando houver dados.
- Os testes de tela usam o Chrome já instalado.

## Problemas conhecidos

- Os algarismos da Caveat não têm largura idêntica, como diz o PROMPT.md: variam até 2,5%, ou 0,6 px na tabela. As colunas ficam alinhadas a olho. Na Kalam a variação passa de 6 px.
- O aviso (sonner) cria estilos ao rodar. Conferir isso ao montar a `Content-Security-Policy` no Bloco 4.
- Neste Windows, `npm` pode ser bloqueado no PowerShell. Use `npm.cmd`.

## Como rodar

- Abrir: `npm.cmd run dev` e depois http://localhost:5173/estilo
- Verificar: `npm.cmd run tipos`, `lint`, `test`, `test:banco` e `test:tela`

## Ideias fora do escopo

Nenhuma.
