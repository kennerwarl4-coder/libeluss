import { expect, test, type Page } from '@playwright/test';
import { enter } from './entrar';

// Os seis critérios de dinheiro da seção 19 do PROMPT.md, feitos pela tela.

const cents = (text: string) => Number(text.replace('−', '-').replace(/[^\d-]/g, ''));

function dayBefore(count: number) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bahia' }).format(new Date());
  const date = new Date(`${today}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - count);
  return date.toISOString().slice(0, 10);
}

async function cash(page: Page) {
  await page.goto('/financas');
  const bank = page.getByText(/^Saldo em conta: /);
  await expect(bank).toBeVisible();
  const available = bank.locator('xpath=preceding-sibling::p[1]');
  return { bank: cents(await bank.innerText()), available: cents(await available.innerText()) };
}

async function openTest(page: Page, startedOn: string) {
  await page.goto('/ofertas/LT-001');
  await page.getByRole('button', { name: 'Abrir teste' }).click();
  const dialog = page.getByRole('dialog', { name: 'Abrir teste' });
  await dialog.getByLabel('Orçamento').fill('250');
  await dialog.getByLabel('CPA máximo').fill('12');
  await dialog.getByLabel('Data de início').fill(startedOn);
  await dialog.getByRole('button', { name: 'Gravar regra e abrir teste' }).click();
  await expect(page.getByText('Regra gravada. Teste aberto')).toBeVisible();
  await expect(dialog).toBeHidden();
}

async function numbers(page: Page, day: string, values: { orders: string; gross: string; media: string }) {
  await page.goto('/ofertas/LT-001?aba=resultados');
  await page.getByRole('button', { name: 'Registrar números' }).click();
  const dialog = page.getByRole('dialog', { name: 'Números do dia' });
  await dialog.getByLabel('Dia', { exact: true }).fill(day);
  await dialog.getByLabel('Vendas').fill(values.orders);
  await dialog.getByLabel('Bruto').fill(values.gross);
  await dialog.getByLabel('Mídia').fill(values.media);
  return dialog;
}

test('os critérios de dinheiro batem na tela', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page);
  const start = await cash(page);

  // 1. Abrir teste de R$ 250 reduz o disponível em R$ 250 e não mexe no saldo.
  await openTest(page, dayBefore(2));
  expect(await cash(page)).toEqual({ bank: start.bank, available: start.available - 25000 });

  // 2. R$ 100 de mídia mostra R$ 112,15.
  const dialog = await numbers(page, dayBefore(1), { orders: '2', gross: '29,80', media: '100' });
  await expect(dialog.getByText('anúncio com imposto R$ 112,15')).toBeVisible();
  await expect(dialog.getByLabel('Taxas')).toHaveValue('1,98');
  await dialog.getByRole('button', { name: 'Salvar números' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('cell', { name: '112,15' }).first()).toBeVisible();

  // 6. O dia sem registro aparece como falta, não como zero, e fica vazio no gráfico.
  await expect(page.getByText('1 dia sem números. Registrar:')).toBeVisible();
  const chart = page.getByRole('table', { name: 'Receita líquida menos anúncio, por dia' });
  await expect(chart.getByRole('row')).toHaveCount(1);

  // 3. A venda não muda o saldo em conta.
  const sold = await cash(page);
  expect(sold.bank).toBe(start.bank);
  await expect(page.getByText('Ainda não é dinheiro disponível')).toBeVisible();

  // 4. Pagar o anúncio devido não muda o disponível; o saldo cai R$ 112,15.
  await page.getByRole('button', { name: 'Pagar anúncio' }).click();
  await expect(page.getByRole('dialog').getByLabel('Valor')).toHaveValue('112,15');
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  const paid = await cash(page);
  expect(paid).toEqual({ bank: sold.bank - 11215, available: sold.available });

  // 3b. O saque confirmado muda o saldo. O valor já vem com o que há a receber: 29,80 - 1,98.
  await page.getByRole('button', { name: 'Registrar saque' }).click();
  await expect(page.getByRole('dialog').getByLabel('Valor')).toHaveValue('27,82');
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await cash(page)).toEqual({ bank: paid.bank + 2782, available: paid.available + 2782 });

  // 5. Contribuições menos despesas gerais batem com o lucro operacional.
  await page.getByRole('button', { name: 'Outra movimentação' }).click();
  await page.getByRole('dialog').getByLabel('Valor').fill('30');
  await page.getByRole('dialog').getByLabel('Observação').fill('Domínio');
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.goto('/financas?ver=resultado');
  const line = async (label: string) => cents(await page.locator('dt', { hasText: new RegExp(`^${label}$`) }).locator('xpath=following-sibling::dd').innerText());
  expect(await line('Contribuição das ofertas')).toBe(2782 - 11215);
  expect(await line('Despesas gerais')).toBe(-3000);
  expect(await line('Lucro operacional')).toBe(2782 - 11215 - 3000);
  await expect(page.getByText('1 dia sem números. Preencher:')).toBeVisible();
});

test('conferir saldo, mudar reserva e estornar', async ({ page }) => {
  await enter(page);
  const start = await cash(page);

  await page.getByRole('button', { name: 'Conferir saldo' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel('Quanto o banco mostra agora').fill(((start.bank - 1000) / 100).toFixed(2).replace('.', ','));
  await dialog.getByRole('button', { name: 'Comparar' }).click();
  await expect(dialog.getByText(/Diferença de .*10,00/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Gravar ajuste' }).click();
  await expect(dialog).toBeHidden();
  const adjusted = await cash(page);
  expect(adjusted).toEqual({ bank: start.bank - 1000, available: start.available - 1000 });

  await page.getByRole('button', { name: 'Mudar reserva' }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog.getByText('Mexer na reserva exige motivo.')).toBeVisible();
  await dialog.getByLabel('Reserva', { exact: true }).fill('0');
  await dialog.getByLabel('Motivo').fill('Teste de tela');
  await dialog.getByRole('button', { name: 'Salvar' }).click();
  await expect(dialog).toBeHidden();
  const free = await cash(page);
  expect(free.available).toBeGreaterThan(adjusted.available);

  await page.goto('/financas?ver=movimentacoes');
  await page.getByRole('button', { name: 'Estornar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Estornar' }).click();
  await expect(page.getByText('estornada', { exact: true })).toBeVisible();
  expect((await cash(page)).bank).toBe(start.bank);
});

test('prevista entra no comprometido e, confirmada, sai do saldo', async ({ page }) => {
  await enter(page);
  const start = await cash(page);
  await page.goto('/financas?ver=movimentacoes');
  await page.getByRole('button', { name: 'Nova movimentação' }).click();
  await page.getByRole('dialog').getByLabel('Valor').fill('50');
  await page.getByRole('dialog').getByLabel('Vencimento').or(page.getByRole('dialog').getByLabel('Data')).fill(dayBefore(-5));
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByText('prevista', { exact: true })).toBeVisible();
  expect(await cash(page)).toEqual({ bank: start.bank, available: start.available - 5000 });
  await page.goto('/financas?ver=movimentacoes');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByText('Movimentação confirmada')).toBeVisible();
  expect(await cash(page)).toEqual({ bank: start.bank - 5000, available: start.available - 5000 });
});

test('colar os números e dar o veredito', async ({ page }) => {
  await enter(page);
  await openTest(page, dayBefore(3));
  const dialog = await numbers(page, dayBefore(1), { orders: '', gross: '', media: '' });
  await dialog.getByLabel('Vendas').focus();
  await page.evaluate(() => {
    const data = new DataTransfer();
    data.setData('text', '30\t447,00\t220');
    document.activeElement?.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(dialog.getByLabel('Bruto')).toHaveValue('447,00');
  await expect(dialog.getByLabel('Mídia')).toHaveValue('220,00');
  await expect(dialog.getByLabel('Taxas')).toHaveValue('29,70');
  await page.keyboard.press('Control+Enter');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Dar veredito' }).click();
  const verdict = page.getByRole('dialog', { name: 'Dar veredito' });
  await verdict.getByRole('button', { name: 'Gravar veredito' }).click();
  await expect(verdict.getByText('Todo veredito precisa de um aprendizado.')).toBeVisible();
  await verdict.getByLabel('O que este teste ensinou?').fill('O anúncio da parede pronta vende mais');
  await verdict.getByLabel('Sua decisão').click();
  await page.getByRole('option', { name: 'Otimizar' }).click();
  await verdict.getByLabel('Por que decidir diferente da regra?').fill('Quero trocar o anúncio antes de seguir');
  await verdict.getByRole('button', { name: 'Gravar veredito' }).click();
  await expect(verdict).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Rodadas anteriores' })).toBeVisible();
});

test('sem internet, os números digitados ficam na tela e salvam depois', async ({ page }) => {
  await enter(page);
  await openTest(page, dayBefore(3));
  const dialog = await numbers(page, dayBefore(1), { orders: '3', gross: '44,70', media: '30' });
  await page.route('**/rpc/save_metrics', (route) => route.abort());
  await dialog.getByRole('button', { name: 'Salvar números' }).click();
  await expect(dialog.getByText('Não salvou. Tentar de novo')).toBeVisible();
  await expect(dialog.getByLabel('Vendas')).toHaveValue('3');
  await expect(dialog.getByLabel('Mídia')).toHaveValue('30');
  await page.unroute('**/rpc/save_metrics');
  await dialog.getByRole('button', { name: 'Salvar números' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('cell', { name: '44,70' }).first()).toBeVisible();
});
