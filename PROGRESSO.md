# Progresso

## Onde estamos

Blocos 0 e 1 aprovados; em 24/12/2026 o Eduardo autorizou seguir pelos próximos. Blocos 2 (dinheiro), 3 (hoje) e 4 (ritmo e proteção): código pronto e testado. As 5 migrações estão no Supabase real.
**Próximo: o Eduardo conferir e autorizar a publicação.** O MVP termina aqui; a fase 2 não começa sem pedido.

## Feito

- Node e Git instalados no computador; projeto criado com tipos estritos, lint e testes.
- SQL extraído do PROMPT.md, sem alteração. As 42 regras passam no PGlite.
- Cores, fontes, folhas (lisa, pautada, quadriculada), ícones e modo legível.
- Componentes: botão, campos, dinheiro, seleção, abas, lista, etiqueta, tabela, barra, diálogo, dica de cálculo, aviso, carregando e vazio.
- Página `/estilo`, só em desenvolvimento.
- Bloco 1: entrar e sair, moldura, Lista, Esteira, Oportunidades, página da oferta (Resumo, Estratégia, Composição, Produção, Diário), portão, limites, exceções, voltar, pausar, arquivar, descartar, reativar e "anotar".
- Bloco 2: Números do dia (colar, taxa sugerida, prévia), abrir teste, continuar, veredito, aba Resultados, Finanças (Caixa, Resultado, Movimentações, Testes), conferir saldo e reserva. Os seis critérios de dinheiro da seção 19 são testados na tela em `tests/e2e/dinheiro.spec.ts`; o alerta do dia sem números aparece na oferta e em Resultado, e em Hoje.
- Bloco 3: tela Hoje (situação, alertas que resolvem, números de ontem, entregas, tarefas, fechamento, preparar amanhã), troca quando o dia já tem 3 entregas, terceiro adiamento, Ctrl + K, atalhos e barra do celular. Hoje abre com uma chamada só ao banco.
- Bloco 4: Planejamento (semana, metas, marcos, revisões), revisão semanal que congela os números, Ajustes, rotinas, planilhas e `COMO-USAR.md`.

## Critérios da seção 19

Conferidos por teste automático, no banco de teste: todos os de Dinheiro; todos os de Ofertas; entrega sem prova; revisão semanal pronta e congelada; os cinco testes de interface. Nas 42 regras do banco: outro usuário e visitante sem login não leem nada. Por busca: nenhuma chave secreta no código, no histórico do Git nem nos arquivos de publicação. Por captura: Hoje, oferta, Finanças, Planejamento e Ajustes em 360 e 1440 px.

Não conferidos:

- Os tempos de 5 minutos, 20 segundos e 5 segundos, com uma pessoa usando.
- "Não consegue criar conta": não é atendido por completo, por decisão do Eduardo (25/12/2026) de manter os cadastros ligados no Supabase. Outra pessoa pode criar um acesso, mas o banco recusa abrir uma operação para ela e não mostra nada (regras testadas no PGlite).
- Lado a lado com as referências: a pasta veio vazia.
- Gravação no Supabase real. Em 25/12/2026 o Eduardo disse que está funcionando; visitante sem login foi barrado no banco real em quatro tabelas e em `open_day`.

## Falta

- Com o Eduardo: trocar a senha do banco e a chave secreta; rodar `supabase/limpar-inicio.sql` no SQL Editor.
- A migração 6 (começo vazio) ainda não foi enviada ao Supabase real. A conta do Eduardo não depende dela.
- Publicado na Vercel pelo Eduardo: https://libeluss.vercel.app. `vercel.json` faz todos os endereços abrirem e repete as proteções de `public/_headers`; mude os dois juntos. No Supabase, Site URL deve ser esse endereço.

## Decisões

- `design/referencias` veio vazia. O visual foi feito pela seção 9 e pelo código do Libellus que está neste computador (cores, pauta, furos, abas, barra lateral). Nada foi copiado de lá.
- `lib/money.ts` foi adiantado do Bloco 2, porque o campo de dinheiro depende dele.
- O PROMPT.md diz que "dois pontos" dão erro. `1.2.3` dá erro, mas `1.234.567,89` é aceito: é assim que o próprio campo mostra valores acima de um milhão.
- Soma que começa com sinal de menos (`-10+5`) é recusada, por ser ambígua.
- Botão principal com o mouse em cima fica claro, porque a regra pede `--paper-mark` e proíbe cores novas.
- Imports usam o atalho `@/` para a pasta `src`.
- O banco de teste local (`scripts/banco-teste.mjs`) roda as migrações reais e imita só o que o sistema usa do Supabase. Não testa o Supabase de verdade.
- **Mudança no PROMPT.md 11.1:** a tela de acesso tem "Criar conta" e "Esqueci a senha", a pedido do Eduardo em 24/12/2026. O banco continua aceitando um dono só: a primeira conta que entrar.
- Gravações entram em uma fila e chegam na ordem. Campos nunca descartam uma escolha feita durante o envio; botões ignoram o segundo clique.
- src/lib/database.types.ts é gerado do banco real e confere tabelas e colunas. Os tipos de domain.ts continuam, porque trazem os formatos das funções e os rótulos.
- Itens da composição são editados em um diálogo, não na própria linha.
- O menu "Mais" usa o DropdownMenu do Radix, que não está na lista de componentes do PROMPT.md.
- Tempo real e arquivos do supabase-js são trocados por peças vazias no `vite.config.ts`. O sistema não usa os dois, e sem isso o carregamento passava da meta de 180 KB.
- Os testes de tela usam o Chrome já instalado.
- A fonte manuscrita é a Delius, no lugar da Kalam, a pedido do Eduardo em 24/12/2026.
- O gráfico diário da oferta mostra receita líquida menos anúncio, sem as despesas da oferta: o banco não devolve despesa por dia.
- **Exceções à regra "fórmula só no SQL":** a verba de testes usada, o saldo dia a dia e a prévia de Números do dia são calculados na tela, porque `cash_position()` não os devolve. A conta é a mesma do banco. Para tirar a exceção, falta uma migração nova.
- Conferir saldo tem dois passos: compara e só depois grava o ajuste.
- O alerta "sem números" abre direto o formulário Números do dia, em vez de só levar o foco ao bloco.
- As sugestões de entrega só são lidas quando o campo recebe o foco, para Hoje continuar com uma chamada.
- **Mudança no PROMPT.md:** a pedido do Eduardo (26/12/2026), saíram a cópia completa, a restauração e os avisos que cobravam isso. As funções `export_all` e `import_all` continuam no banco, sem uso. O critério "a exportação volta igual" deixou de valer.
- A quarta meta no mesmo período é barrada na tela, não no banco.
- O dia válido mostrado na semana é calculado na tela, com a mesma regra de `valid_days()`.
- Conferir o saldo, antes de fechar a semana, é sugerido e não obrigatório.
- As planilhas usam ponto e vírgula e vírgula decimal.
- A barra lateral tem 96 px, e não 80: com a letra nova, "Planejamento" não cabia.
- **Mudança no PROMPT.md, seção 17:** a pedido do Eduardo (25/12/2026), o primeiro acesso começa vazio, só com as contas e duas rotinas (migração 6). As ofertas antigas viraram exemplo dos testes (`scripts/exemplo.mjs`).
- O repositório no GitHub é público, por decisão do Eduardo (25/12/2026): o sistema é aberto. Falta ele escolher a licença.

- **Mudança no PROMPT.md:** a pedido do Eduardo (30/12/2026), o uso ficou mais simples para uma rotina sem hora fixa e com fases misturadas:
  - Hoje tem o quadro "Agora", com um passo por vez (`lib/next-step.ts`). "Agora não" vale para o dia, só naquele aparelho.
  - "Cadastrar oferta que já existe" cria a oferta já em Produção ou Pronta. O motivo fica no diário como exceção.
  - Estratégia mostra quatro campos; o resto é opcional e fica recolhido.
  - Concluir pede a prova e um toque. A caixa "Trabalho no próprio sistema" saiu da tela.
  - O fechamento pede só a primeira entrega de amanhã, e já a cria.
  - Os filtros de Ofertas só aparecem quando há mais de 5 ofertas, ou alguma pausada, descartada ou arquivada.
  - O manual abre em `/manual` e é o próprio COMO-USAR.md.
- Conferido em 30/12/2026: tipos, lint, 73 testes de lógica, 42 regras do banco, 45 testes de tela e a versão de publicação. O banco não mudou.

## Problemas conhecidos

- Os algarismos da Caveat não têm largura idêntica, como diz o PROMPT.md: variam até 2,5%, ou 0,6 px na tabela. As colunas ficam alinhadas a olho. Na Kalam a variação passa de 6 px.
- A `Content-Security-Policy` permite estilos embutidos, porque o aviso (sonner) e o Radix precisam deles.
- O arquivo inicial tem 162 KB comprimidos. Somando os arquivos da própria tela, abrir Ofertas baixa cerca de 200 KB.
- Neste Windows, `npm` pode ser bloqueado no PowerShell. Use `npm.cmd`.

## Como rodar

- Abrir: `npm.cmd run dev` e depois http://localhost:5173/estilo
- Abrir com o banco de teste: `npm.cmd run teste` e depois http://localhost:5174 (qualquer e-mail, senha `teste`; tudo some ao encerrar)
- Verificar: `npm.cmd run tipos`, `lint`, `test`, `test:banco` e `test:tela`

## Ideias fora do escopo

Nenhuma.
