import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { dayFrom, enter, lastMonday } from './entrar';

const short = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

test('mover pela semana e decidir no terceiro adiamento', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page);
  await page.locator('#entrega-1').fill('Escrever a página');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Concluir: Escrever a página' })).toBeEnabled();

  const tomorrow = dayFrom(1);
  const card = page.getByRole('listitem').filter({ hasText: 'Escrever a página' });
  for (let turn = 0; turn < 2; turn += 1) {
    await page.goto('/hoje');
    await page.getByRole('listitem').filter({ hasText: 'Escrever a página' }).getByRole('button', { name: 'Mais' }).click();
    await page.getByRole('menuitem', { name: 'Amanhã' }).click();
    await expect(page.getByText('Ficou para amanhã')).toBeVisible();
    await page.goto(`/planejamento?ver=semana&segunda=${tomorrow}`);
    await card.getByRole('button', { name: 'Mover' }).click();
    await page.getByRole('menuitem', { name: short(dayFrom(0)) }).click();
    await expect(page.getByText('Ficou para hoje')).toBeVisible();
  }
  await page.goto('/hoje');
  await page.getByRole('listitem').filter({ hasText: 'Escrever a página' }).getByRole('button', { name: 'Mais' }).click();
  await page.getByRole('menuitem', { name: 'Amanhã' }).click();
  const split = page.getByRole('dialog', { name: 'Terceiro adiamento' });
  await split.getByLabel('Parte menor, para amanhã').fill('Só o título');
  await split.getByLabel('O resto, para a semana').fill('O corpo da página');
  await split.getByRole('button', { name: 'Dividir em duas' }).click();
  await expect(split).toBeHidden();
  await page.goto(`/planejamento?ver=semana&segunda=${tomorrow}`);
  await expect(page.getByText('Só o título')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Sem dia' }).getByText('O corpo da página')).toBeVisible();
  await expect(page.getByText('Escrever a página')).toBeHidden();
});

test('a quarta meta do mês é barrada; a manual tem campo e marco se conclui', async ({ page }) => {
  await enter(page);
  await page.goto('/planejamento?ver=metas');
  await expect(page.getByText(/0 de 3, até .*: faltam 3 em/)).toBeVisible();
  await page.getByRole('button', { name: 'Nova meta' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nova meta' });
  await dialog.getByLabel('Nome').fill('Cem vendas');
  await dialog.getByLabel('Alvo').fill('100');
  await dialog.getByLabel('Unidade, se tiver').fill('vendas');
  await dialog.getByLabel('Começa em').fill('2027-01-05');
  await dialog.getByLabel('Prazo').fill('2027-01-31');
  await dialog.getByLabel('Como saber que terminou').fill('Painel da Hero');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog.getByText(/Já são 3 metas neste período/)).toBeVisible();
  await dialog.getByLabel('Começa em').fill('2027-03-01');
  await dialog.getByLabel('Prazo').fill('2027-03-31');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();
  const value = page.getByLabel('Valor atual de Cem vendas');
  await value.fill('40');
  await value.blur();
  await expect(page.getByText(/40 vendas de 100 vendas/)).toBeVisible();
  await expect(page.getByText(/faltam 60 vendas em/)).toBeVisible();

  await page.getByRole('button', { name: 'Concluir: Conta de pagamento e hospedagem regularizadas' }).click();
  await expect(page.getByText('Nenhum marco aberto')).toBeVisible();
});

test('a revisão semanal guarda o rascunho, congela e vira prioridade', async ({ page }) => {
  await enter(page);
  const monday = lastMonday();
  await page.goto(`/planejamento/semana/${monday}`);
  await expect(page.getByText('primeira semana')).toBeVisible();
  await expect(page.getByText('sem dados').first()).toBeVisible();
  await page.getByLabel('Qual foi o principal erro').fill('Comecei tarde');
  await page.reload();
  await expect(page.getByLabel('Qual foi o principal erro')).toHaveValue('Comecei tarde');
  await page.getByRole('button', { name: 'Fechar a semana' }).click();
  await expect(page.getByText('Escreva pelo menos uma prioridade.')).toBeVisible();
  await page.getByLabel('Prioridade 1').fill('Abrir o teste da LT-001');
  await page.getByRole('button', { name: 'Fechar a semana' }).click();
  await expect(page.getByText('Semana fechada. Estes números não mudam mais.')).toBeVisible();
  await expect(page.getByText('Comecei tarde')).toBeVisible();

  // Dinheiro que entra depois não muda a semana fechada
  const frozen = await page.locator('main').innerText();
  await page.locator('body').press('m');
  const dialog = page.getByRole('dialog', { name: 'Nova movimentação' });
  await dialog.getByLabel('Valor').fill('500');
  await dialog.getByLabel('Data').fill(monday);
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByText('Semana fechada. Estes números não mudam mais.')).toBeVisible();
  expect(await page.locator('main').innerText()).toBe(frozen);

  await page.goto('/hoje');
  await page.locator('#entrega-1').focus();
  await page.getByRole('button', { name: 'Abrir o teste da LT-001', exact: true }).click();
  await expect(page.getByText('1. Abrir o teste da LT-001')).toBeVisible();
});

test('no domingo, Hoje lembra da revisão, e o aviso some depois de feita', async ({ page }) => {
  await enter(page);
  // O banco responde de verdade; só a data da resposta vira o último domingo.
  const day = new Date(`${lastMonday()}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 6);
  await page.route('**/rest/v1/rpc/open_day', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as Record<string, unknown>;
    await route.fulfill({ response, json: { ...body, day: day.toISOString().slice(0, 10) } });
  });
  await page.goto('/hoje');
  await page.getByRole('link', { name: 'Fazer a revisão da semana' }).click();
  await page.getByLabel('Prioridade 1').fill('Gravar criativos');
  await page.getByRole('button', { name: 'Fechar a semana' }).click();
  await expect(page.getByText('Semana fechada. Estes números não mudam mais.')).toBeVisible();
  await page.goto('/hoje');
  await expect(page.getByRole('heading', { name: 'Entregas' })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByRole('link', { name: 'Fazer a revisão da semana' })).toBeHidden();
});

test('ajustes salvam sozinhos e recusam valor errado', async ({ page }) => {
  await enter(page);
  await page.goto('/ajustes');
  const tax = page.getByLabel('Provisão de imposto, em % da receita bruta');
  await tax.fill('6');
  await tax.blur();
  await expect(page.getByText('Salvo', { exact: true })).toBeVisible();
  await expect(tax).toHaveValue('6,00');
  const hour = page.getByLabel('Hora de fechamento');
  await hour.fill('30');
  await hour.blur();
  await expect(page.getByText('Use uma hora de 0 a 23.')).toBeVisible();
  await page.getByLabel('Nova rotina').fill('Ver comentários');
  await page.keyboard.press('Enter');
  await page.getByRole('checkbox', { name: 'Dom: Ver comentários' }).click();
  await page.reload();
  await expect(tax).toHaveValue('6,00');
  await expect(hour).toHaveValue('18');
  await expect(page.getByRole('checkbox', { name: 'Seg: Ver comentários' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Dom: Ver comentários' })).not.toBeChecked();
});

async function backup(page: Page) {
  await page.goto('/ajustes');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar cópia completa' }).click();
  const file = await (await waiting).path();
  return { file, data: JSON.parse(await readFile(file, 'utf8')) as { exported_at?: string; workspace: Record<string, unknown>; data: Record<string, unknown[]> } };
}

test('a cópia volta igual em um projeto vazio e é recusada em um cheio', async ({ browser }) => {
  test.setTimeout(90_000);
  const first = await (await browser.newContext()).newPage();
  await enter(first);
  await first.locator('#entrega-1').fill('Entrega da cópia');
  await first.keyboard.press('Enter');
  await expect(first.getByRole('button', { name: 'Concluir: Entrega da cópia' })).toBeEnabled();
  await first.locator('body').press('m');
  await first.getByRole('dialog').getByLabel('Valor').fill('12,34');
  await first.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(first.getByRole('dialog')).toBeHidden();
  const original = await backup(first);

  const second = await (await browser.newContext()).newPage();
  await second.goto('/entrar');
  await second.getByRole('button', { name: 'Restaurar uma cópia' }).click();
  await second.getByLabel('E-mail').fill(`copia${Date.now()}@teste.local`);
  await second.getByLabel('Senha').fill('teste');
  await second.getByRole('button', { name: 'Entrar', exact: true }).click();
  await second.getByLabel('Arquivo da cópia').setInputFiles(original.file);
  await expect(second.getByText(/com 10 ofertas e 1 movimentações/)).toBeVisible();
  await second.getByRole('button', { name: 'Restaurar', exact: true }).click();
  await expect(second.getByText('1. Entrega da cópia')).toBeVisible();

  const copy = await backup(second);
  // Mudam só o momento da cópia, o identificador do projeto e o dono das linhas.
  const clean = (value: typeof original.data) =>
    JSON.parse(
      JSON.stringify(value, (key, item: unknown) => (['exported_at', 'last_export_at', 'workspace_id'].includes(key) ? undefined : item)),
    ) as typeof original.data;
  const sorted = (rows: unknown[] = []) => rows.map((row) => JSON.stringify(row)).sort();
  const [a, b] = [clean(original.data), clean(copy.data)];
  expect({ ...b.workspace, id: '' }).toEqual({ ...a.workspace, id: '' });
  expect(Object.keys(b.data)).toEqual(Object.keys(a.data));
  for (const table of Object.keys(a.data).filter((name) => name !== 'activity_log')) expect(sorted(b.data[table]), table).toEqual(sorted(a.data[table]));
  expect(b.data.activity_log).toHaveLength(a.data.activity_log?.length ?? 0);

  await second.goto('/restaurar');
  await second.getByLabel('Arquivo da cópia').setInputFiles(original.file);
  await second.getByRole('button', { name: 'Restaurar', exact: true }).click();
  await expect(second.getByText('A importação só funciona em um projeto vazio.')).toBeVisible();
});

test('as planilhas baixam com os valores', async ({ page }) => {
  await enter(page);
  await page.locator('body').press('m');
  await page.getByRole('dialog').getByLabel('Valor').fill('1.234,56');
  await page.getByRole('dialog').getByLabel('Observação').fill('=perigo');
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.goto('/ajustes');
  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Movimentações em planilha' }).click();
  const text = await readFile(await (await waiting).path(), 'utf8');
  expect(text).toContain(`${dayFrom(0)};Despesa;confirmada;geral;;'=perigo;-1234,56`);
});
