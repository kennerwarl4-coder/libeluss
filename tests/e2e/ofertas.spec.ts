import { expect, test, type Page } from '@playwright/test';
import { enter as enterToday } from './entrar';

async function enter(page: Page) {
  await enterToday(page);
  await page.goto('/ofertas');
  await expect(page.getByRole('heading', { name: 'Ofertas' })).toBeVisible();
}

async function choose(page: Page, label: string | RegExp, option: string | RegExp) {
  await page.getByLabel(label).click();
  await page.getByRole('option', { name: option }).click();
}

async function addLink(page: Page, field: string, name: string, price?: string) {
  await page.locator(`#${field}`).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nome').fill(name);
  await dialog.getByLabel('Link').fill('https://exemplo.com/anuncio');
  if (price) await dialog.getByLabel('Preço do concorrente').fill(price);
  await dialog.getByRole('button', { name: 'Adicionar' }).click();
  await expect(dialog).toBeHidden();
}

test('senha errada avisa e a sessão continua ao recarregar', async ({ page }) => {
  await page.goto('/ofertas');
  await expect(page).toHaveURL(/entrar/);
  await page.getByLabel('E-mail').fill('x@teste.local');
  await page.getByLabel('Senha').fill('errada');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('E-mail ou senha não conferem.')).toBeVisible();

  await enter(page);
  await page.reload();
  await expect(page.getByRole('link', { name: 'Faça em Drywall' })).toBeVisible();
  await page.getByRole('link', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL(/entrar/);
});

test('uma ideia vira LT-002 com a pesquisa preservada', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page);

  // Nova ideia pela ação rápida
  await page.getByRole('button', { name: 'anotar' }).click();
  await page.getByLabel('Nome da ideia').fill('Horta em Garrafa');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Ideia salva')).toBeVisible();

  await page.getByRole('tab', { name: 'Oportunidades' }).click();
  await page.getByRole('button', { name: 'Pesquisar Horta em Garrafa' }).click();

  // O portão mostra o que falta e o link leva ao campo
  const gate = page.getByRole('dialog', { name: 'Avançar para Pesquisa' });
  await expect(gate.getByText('Público definido')).toBeVisible();
  await expect(gate.getByRole('button', { name: 'Avançar mesmo assim' })).toBeVisible();
  await gate.getByRole('link', { name: 'Resolver' }).first().click();
  await expect(page.locator('#audience')).toBeFocused();
  const address = page.url();
  expect(address).toContain('/ofertas/OP-011');

  // Texto salva sozinho
  await page.locator('#audience').fill('Quem mora em apartamento');
  await page.locator('#problem').fill('Quer tempero fresco e não tem quintal');
  await page.locator('#promise').fill('Colher em 30 dias');
  await page.locator('#promise').blur();
  await expect(page.getByText('salvo', { exact: true })).toHaveCount(3);

  await page.getByRole('button', { name: 'Começar pesquisa' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Avançar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Selecionar', exact: true })).toBeVisible();

  // Pesquisa e avaliação
  for (const name of ['Anúncio 1', 'Anúncio 2', 'Anúncio 3']) await addLink(page, 'evidencia', name);
  for (const name of ['Rival 1', 'Rival 2']) await addLink(page, 'concorrente', name, '19,90');
  await choose(page, /Dá para produzir/, 'Sim');
  for (const label of ['Evidência de demanda', 'Dor ou desejo', 'Potencial', 'Facilidade', 'Diferenciação']) {
    await choose(page, new RegExp(`^${label}`), /^3/);
  }
  await expect(page.getByText('Nota: 75 de 100')).toBeVisible();

  // Filtro jurídico não aceita exceção
  await page.getByRole('button', { name: 'Selecionar', exact: true }).click();
  const locked = page.getByRole('dialog', { name: 'Avançar para Selecionada' });
  await expect(locked.getByText('Não aceita exceção')).toBeVisible();
  await expect(locked.getByRole('button', { name: /Avançar/ })).toHaveCount(0);
  await locked.getByRole('button', { name: 'Fechar' }).click();

  await choose(page, /Usa personagem/, 'Não');
  await page.getByRole('button', { name: 'Selecionar', exact: true }).click();
  await locked.getByRole('button', { name: 'Avançar', exact: true }).click();
  await expect(page.getByText('Horta em Garrafa agora é LT-002')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'LT-002 Horta em Garrafa' })).toBeVisible();

  // O endereço antigo continua valendo e a pesquisa está inteira
  await page.goto('/ofertas/LT-002?aba=estrategia');
  await expect(page.locator('#audience')).toHaveValue('Quem mora em apartamento');
  await expect(page.locator('#promise')).toHaveValue('Colher em 30 dias');
  await expect(page.getByText('Rival 2')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Evidências de demanda' }).getByRole('listitem')).toHaveCount(3);
  await page.goto('/ofertas/OP-011');
  await expect(page.getByRole('heading', { name: 'LT-002 Horta em Garrafa' })).toBeVisible();
});

test('segunda oferta em construção é barrada e aceita justificativa', async ({ page }) => {
  await enter(page);
  // Leva a LT-001 de volta para Produção: ocupa a única vaga de construção.
  await page.getByRole('link', { name: 'Faça em Drywall' }).click();
  await page.getByRole('button', { name: 'Mais' }).click();
  await page.getByRole('menuitem', { name: 'Voltar de etapa' }).click();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(page.getByText('Voltar de etapa exige um motivo.')).toBeVisible();
  await page.getByLabel('Motivo').fill('Rever o checklist');
  await page.keyboard.press('Control+Enter');
  await expect(page.getByRole('button', { name: 'Marcar como pronta' })).toBeVisible();

  await page.goto('/ofertas/OP-004?aba=estrategia');
  await choose(page, /Usa personagem/, 'Não');
  for (const [button, stage] of [['Começar pesquisa', 'Pesquisa'], ['Selecionar', 'Selecionada']] as const) {
    await page.getByRole('button', { name: button, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: `Avançar para ${stage}` });
    await dialog.getByRole('button', { name: 'Avançar mesmo assim' }).click();
    await expect(dialog.getByText('Escreva o motivo.')).toBeVisible();
    await dialog.getByLabel('Motivo para avançar').fill('Teste de exceção');
    await dialog.getByRole('button', { name: 'Avançar mesmo assim' }).click();
    await expect(dialog).toBeHidden();
  }
  await page.goto('/ofertas/LT-002?aba=composicao');
  const price = page.getByLabel('Preço estimado');
  await price.fill('14,90');
  await price.press('Enter');
  await page.getByRole('button', { name: 'Começar estruturação' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Avançar', exact: true }).click();
  await expect(dialog.getByText('Limite de 1 atingido: LT-001')).toBeVisible();
  await dialog.getByLabel('Motivo para avançar').fill('Caso especial');
  await dialog.getByRole('button', { name: 'Avançar mesmo assim' }).click();
  await expect(page.getByRole('button', { name: 'Começar produção' })).toBeVisible();

  await page.getByRole('tab', { name: 'Diário' }).click();
  await expect(page.getByText('exceção à regra')).toHaveCount(3);
  await page.getByRole('button', { name: 'Mostrar histórico completo' }).click();
  await expect(page.getByText('Etapa de Selecionada para Estruturação')).toBeVisible();

  await page.goto('/ofertas?ver=esteira');
  await expect(page.getByText('2 de 1', { exact: true })).toBeVisible();
});

test('descartar exige motivo e aprendizado; pausar e reativar funcionam', async ({ page }) => {
  await enter(page);
  await page.goto('/ofertas/OP-005');
  const open = async (item: string) => {
    await page.getByRole('button', { name: 'Mais' }).click();
    await page.getByRole('menuitem', { name: item }).click();
  };
  await open('Descartar');
  const dialog = page.getByRole('dialog', { name: 'Descartar oferta' });
  await dialog.getByRole('button', { name: 'Descartar' }).click();
  await expect(dialog.getByText('Escreva o motivo.')).toBeVisible();
  await dialog.getByLabel('Motivo').fill('Sem demanda');
  await dialog.getByRole('button', { name: 'Descartar' }).click();
  await expect(dialog.getByText('Registre o que você aprendeu.')).toBeVisible();

  // Fechar com texto digitado pergunta antes
  await page.keyboard.press('Escape');
  await expect(dialog.getByText('Descartar o que você escreveu?')).toBeVisible();
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await dialog.getByLabel('O que você aprendeu').fill('Ninguém procura por isso');
  await dialog.getByRole('button', { name: 'Descartar' }).click();
  await expect(page.getByRole('button', { name: 'Reativar' })).toBeVisible();

  await page.goto('/ofertas?situacao=descartada');
  await expect(page.getByText('Descartada: Sem demanda')).toBeVisible();

  await page.goto('/ofertas/OP-005');
  await page.getByRole('button', { name: 'Reativar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reativar' }).click();
  await expect(page.getByRole('button', { name: 'Começar pesquisa' })).toBeVisible();
  await open('Pausar');
  await page.getByRole('dialog').getByLabel('Motivo').fill('Esperar o verão');
  await page.getByRole('dialog').getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByText('Pausada', { exact: true })).toBeVisible();
});

test('composição, checklist e segredo em link', async ({ page }) => {
  await enter(page);
  await page.goto('/ofertas/LT-001?aba=composicao');
  await expect(page.getByText('Preço médio de 2 planos ativos')).toContainText('21,41');
  await page.getByRole('button', { name: /Usar/ }).click();
  await expect(page.getByLabel('CPA máximo')).toHaveValue('21,41');

  const guarantee = page.getByLabel('Garantia, em dias');
  await guarantee.fill('5');
  await guarantee.press('Enter');
  await expect(page.getByText('O consumidor tem 7 dias')).toBeVisible();

  // Preço inválido não pode salvar o valor antigo em silêncio
  await page.getByRole('button', { name: 'Editar Essencial' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Preço').fill('1.2.3');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog.getByText('Valor não reconhecido')).toBeVisible();
  await dialog.getByLabel('Preço').fill('19,90');
  await page.keyboard.press('Control+Enter');
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Essencial, R$\u00a019,90')).toBeVisible();

  await page.getByRole('button', { name: 'Remover Fichas de obra' }).click();
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByRole('button', { name: 'Remover Fichas de obra' })).toBeVisible();

  await page.getByRole('tab', { name: 'Produção' }).click();
  const check = page.getByRole('checkbox', { name: 'Conferida no celular' });
  const written = page.waitForResponse((reply) => reply.request().method() === 'PATCH' && reply.ok());
  await check.click();
  await expect(check).toBeChecked();
  await written;
  await page.reload();
  await expect(check).toBeChecked();

  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await dialog.getByLabel('Nome').fill('Painel');
  await dialog.getByLabel('Link').fill('https://a.com/?senha=123');
  await dialog.getByRole('button', { name: 'Adicionar' }).click();
  await expect(dialog.getByText('Isto parece uma senha ou chave')).toBeVisible();
});

test('falha de rede mantém o texto digitado e permite tentar de novo', async ({ page }) => {
  await enter(page);
  await page.goto('/ofertas/OP-004?aba=estrategia');
  await expect(page.locator('#audience')).toBeVisible();
  await page.route('**/rest/v1/offers*', (route) => (route.request().method() === 'PATCH' ? route.abort() : route.continue()));
  await page.locator('#audience').fill('Texto que não pode sumir');
  await page.locator('#audience').blur();
  const retry = page.getByRole('button', { name: 'Não salvou. Tentar de novo' });
  await expect(retry).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#audience')).toHaveValue('Texto que não pode sumir');
  await page.unroute('**/rest/v1/offers*');
  await retry.click();
  await expect(page.getByText('salvo', { exact: true })).toBeVisible();
});
