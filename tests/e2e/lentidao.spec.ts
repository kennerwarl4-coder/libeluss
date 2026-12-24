import { expect, test } from '@playwright/test';
import { enter } from './entrar';

// A internet de verdade demora. Escolhas seguidas não podem se perder nem piscar.
test('com rede lenta, escolhas e marcações seguidas são todas gravadas', async ({ page }) => {
  test.setTimeout(60_000);
  await enter(page);
  await page.goto('/ofertas/OP-004?aba=estrategia');
  await expect(page.locator('#s_demand')).toBeVisible();
  await page.route('**/rest/v1/**', async (route) => {
    await new Promise((done) => setTimeout(done, 700));
    await route.continue();
  });
  const criteria = ['s_demand', 's_pain', 's_ticket', 's_ease', 's_diff'];
  for (const id of criteria) {
    await page.locator(`#${id}`).click();
    await page.getByRole('option', { name: /^3/ }).click();
    await expect(page.locator(`#${id}`)).toHaveText('3', { timeout: 300 });
  }
  await expect(page.getByText('Nota: 75 de 100')).toBeVisible({ timeout: 15_000 });
  await page.reload();
  for (const id of criteria) await expect(page.locator(`#${id}`)).toHaveText('3');

  await page.goto('/ofertas/LT-001?aba=producao');
  let written = 0;
  page.on('response', (reply) => {
    if (reply.request().method() === 'PATCH' && reply.ok()) written += 1;
  });
  const boxes = ['Conferida no celular', 'Entrega automática funcionando', 'Canal de atendimento e reembolso'];
  for (const name of boxes) {
    await page.getByRole('checkbox', { name }).click();
    await expect(page.getByRole('checkbox', { name })).toBeChecked({ timeout: 300 });
  }
  await expect.poll(() => written, { timeout: 10_000 }).toBe(boxes.length);
  await page.reload();
  for (const name of boxes) await expect(page.getByRole('checkbox', { name })).toBeChecked();
});

test('se o banco recusar a marcação, ela volta e avisa', async ({ page }) => {
  await enter(page);
  await page.goto('/ofertas/LT-001?aba=producao');
  const box = page.getByRole('checkbox', { name: 'Conferida no celular' });
  await expect(box).toBeVisible();
  await page.route('**/rest/v1/checklist_items*', (route) => (route.request().method() === 'PATCH' ? route.abort() : route.continue()));
  await box.click();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toBeVisible();
  await expect(box).not.toBeChecked();
});
