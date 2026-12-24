import { expect, test, type Page } from '@playwright/test';
import { enter } from './entrar';

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bahia' }).format(new Date());
function dayFrom(count: number) {
  const date = new Date(`${today()}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
const list = (page: Page) => page.getByRole('list', { name: 'Entregas de hoje' });

async function newTask(page: Page, title: string, day?: string) {
  await page.locator('body').press('t');
  const dialog = page.getByRole('dialog', { name: 'Nova tarefa ou entrega' });
  await dialog.getByLabel('O que será feito').fill(title);
  if (day) await dialog.getByLabel('Dia').fill(day);
  await dialog.getByRole('button', { name: 'Criar' }).click();
  return dialog;
}

test('abrir o dia, criar entregas, concluir com prova e fechar, só com o teclado', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page);
  const keys = page.keyboard;

  // Entrega principal, com a oferta escolhida por @
  await page.locator('#entrega-1').focus();
  await keys.type('Gravar dois criativos @dry');
  await expect(page.getByRole('list', { name: 'Ofertas' })).toBeVisible();
  await keys.press('Enter');
  await expect(page.getByRole('button', { name: 'Tirar a oferta LT-001' })).toBeVisible();
  await keys.press('Enter');
  await expect(list(page).getByText('1. Gravar dois criativos')).toBeVisible();
  await expect(list(page).getByText('LT-001, entrega principal')).toBeVisible();

  await page.locator('#entrega-2').focus();
  await keys.type('Revisar a página');
  await keys.press('Enter');
  await expect(list(page).getByText('2. Revisar a página')).toBeVisible();

  // Sem prova não conclui
  const finish = page.getByRole('button', { name: 'Concluir: Gravar dois criativos' });
  await expect(finish).toBeEnabled();
  await finish.focus();
  await keys.press('Enter');
  await keys.press('Enter');
  await expect(page.getByText('Cole o link ou escreva a prova.')).toBeVisible();
  await keys.type('https://exemplo.com/video');
  await keys.press('Tab');
  await keys.press('Space');
  await expect(page.getByRole('radio', { name: 'Etapa' })).toBeChecked();
  await keys.press('Enter');
  await expect(list(page).getByText('concluída', { exact: true }).last()).toBeVisible();
  await expect(list(page).getByText('Prova: https://exemplo.com/video. Moveu: etapa')).toBeVisible();

  // Desfazer volta; concluir de novo
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await finish.click();
  await page.getByLabel('Prova: link ou texto curto').fill('Vídeos no Drive');
  await page.getByRole('radio', { name: 'Dinheiro' }).check();
  await page.getByRole('button', { name: 'Salvar prova' }).click();
  await expect(list(page).getByText('Prova: Vídeos no Drive. Moveu: dinheiro')).toBeVisible();

  // Fechamento: a entrega aberta pede destino
  const open = page.getByRole('button', { name: 'Fechar o dia' });
  if (!(await page.getByLabel('O que saiu').isVisible())) await open.click();
  await expect(page.getByLabel('O que saiu')).toHaveValue('Gravar dois criativos');
  await expect(open).toBeDisabled();
  await page.getByRole('button', { name: 'Semana: Revisar a página' }).click();
  await expect(open).toBeEnabled();
  await page.getByLabel('Qual foi a dificuldade').fill('A luz do quarto');
  await page.getByLabel('Qual é a próxima ação').fill('Subir os criativos');
  await keys.press('Control+Enter');
  await expect(page.getByText('Dia fechado.', { exact: true })).toBeVisible();
  await expect(page.getByText('1 de 5 dias válidos nesta semana')).toBeVisible();
  await page.getByRole('button', { name: 'Preparar amanhã: Subir os criativos' }).click();
  await expect(page.getByText('Primeira entrega de amanhã: Subir os criativos')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Primeira entrega de amanhã: Subir os criativos')).toBeVisible();
});

test('a quarta entrega do dia pede troca, e o atraso ganha destino', async ({ page }) => {
  await enter(page);
  for (const title of ['Uma', 'Duas', 'Três']) {
    await newTask(page, title);
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  await expect(list(page).getByRole('listitem')).toHaveCount(3);
  const dialog = await newTask(page, 'Quatro');
  await expect(dialog.getByText('O dia já tem 3 entregas. Troque uma delas.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Mandar para a semana: Duas' }).click();
  await expect(dialog.getByText('O dia já tem 3 entregas. Troque uma delas.')).toBeHidden();
  await dialog.getByRole('button', { name: 'Criar' }).click();
  await expect(dialog).toBeHidden();
  await expect(list(page).getByText(/Quatro/)).toBeVisible();
  await expect(list(page).getByText(/Duas/)).toBeHidden();

  await newTask(page, 'Ficou para trás', dayFrom(-2));
  await page.getByRole('button', { name: 'Reagendar: 1 item atrasado' }).click();
  // Hoje está cheio: abre a troca e, com a vaga, a tarefa entra sozinha.
  await page.getByRole('button', { name: 'Fazer hoje: Ficou para trás' }).click();
  const swap = page.getByRole('dialog', { name: 'Este dia já tem 3 entregas' });
  await swap.getByRole('button', { name: 'Cancelar: Três' }).click();
  await expect(swap).toBeHidden();
  await expect(page.getByText('Nenhum atrasado')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list(page).getByText(/Ficou para trás/)).toBeVisible();
});

test('bloquear, tornar principal e rotinas', async ({ page }) => {
  await enter(page);
  await newTask(page, 'Primeira');
  await newTask(page, 'Segunda');
  const second = list(page).getByRole('listitem').filter({ hasText: 'Segunda' });
  await second.getByRole('button', { name: 'Mais' }).click();
  await page.getByRole('menuitem', { name: 'Tornar principal' }).click();
  await expect(list(page).getByText('1. Segunda')).toBeVisible();
  await second.getByRole('button', { name: 'Mais' }).click();
  await page.getByRole('menuitem', { name: 'Bloquear' }).click();
  await page.getByLabel('O que está bloqueando: Segunda').fill('Falta a foto');
  await page.keyboard.press('Enter');
  await expect(second.getByText('Bloqueada: Falta a foto')).toBeVisible();
  await page.reload();
  await expect(second.getByText('Bloqueada: Falta a foto')).toBeVisible();

  await page.getByRole('button', { name: /rotina/ }).click();
  const routine = page.getByRole('checkbox', { name: 'Registrar os números de ontem' });
  await routine.click();
  await expect(routine).toBeChecked();
  await page.reload();
  await page.getByRole('button', { name: /rotina|pendente/ }).click();
  await expect(routine).toBeChecked();
});

test('atalhos e busca', async ({ page }) => {
  await enter(page);
  const keys = page.keyboard;
  const body = page.locator('body');
  await body.press('2');
  await expect(page).toHaveURL(/ofertas/);
  await body.press('3');
  await expect(page).toHaveURL(/financas/);
  await body.press('1');
  await expect(page).toHaveURL(/hoje/);
  await body.press('?');
  await expect(page.getByRole('dialog', { name: 'Atalhos' })).toBeVisible();
  await keys.press('Escape');

  // Digitando, a letra é só letra
  await page.locator('#entrega-1').focus();
  await keys.type('n t m i d 2');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#entrega-1')).toHaveValue('n t m i d 2');
  await page.locator('#entrega-1').fill('');
  await page.locator('#entrega-1').blur();

  // Código e Enter abre direto
  await body.press('Control+k');
  await expect(page.getByRole('option', { name: /Faça em Drywall/ })).toBeVisible();
  await keys.type('LT-001');
  await keys.press('Enter');
  await expect(page).toHaveURL(/ofertas\/LT-001/);

  // Dentro da oferta, a tarefa já vem ligada a ela
  await expect(page.getByRole('heading', { name: /LT-001/ })).toBeVisible();
  await body.press('t');
  await expect(page.getByRole('dialog').getByLabel('Oferta')).toContainText('LT-001');
  await keys.press('Escape');

  await body.press('Control+k');
  await keys.type('abelha');
  await expect(page.getByRole('option', { name: /Caixa Certa de Abelha/ })).toBeVisible();
  await keys.press('Enter');
  await expect(page).toHaveURL(/ofertas\/OP-/);

  await body.press('Control+k');
  await keys.type('moviment');
  await keys.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Nova movimentação' })).toBeVisible();
});

test('Hoje abre com uma chamada só', async ({ page }) => {
  await enter(page);
  const calls: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/rest/v1/') && request.method() !== 'OPTIONS') calls.push(new URL(request.url()).pathname);
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Entregas' })).toBeVisible();
  await page.waitForTimeout(800);
  expect(calls).toEqual(['/rest/v1/rpc/open_day']);
});
