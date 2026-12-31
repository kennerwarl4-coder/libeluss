import { expect, test, type Page } from '@playwright/test';
import { enter } from './entrar';

const now = (page: Page) => page.getByRole('region', { name: 'Agora' });

test('Agora leva a entrega do começo ao fechamento, e "Agora não" passa adiante', async ({ page }) => {
  await enter(page);
  await expect(now(page).getByText(/LT-001/).first()).toBeVisible();
  await now(page).getByRole('button', { name: 'Agora não' }).click();
  await expect(now(page).getByText('Nada urgente')).toBeVisible();
  await page.reload();
  await expect(now(page).getByText('Nada urgente')).toBeVisible();
  await now(page).getByRole('button', { name: 'Mostrar o que pulei' }).click();
  await expect(now(page).getByText(/LT-001/).first()).toBeVisible();

  await page.locator('#entrega-1').fill('Gravar o anúncio');
  await page.keyboard.press('Enter');
  await expect(now(page).getByText('Gravar o anúncio')).toBeVisible();
  await now(page).getByRole('button', { name: 'Concluir agora' }).click();
  await page.getByLabel('Prova: link ou texto curto').fill('Vídeo no Drive');
  await page.getByRole('button', { name: 'Etapa', exact: true }).click();
  await expect(now(page).getByText('Feche o dia')).toBeVisible();
  await now(page).getByRole('button', { name: 'Ir para o fechamento' }).click();
  await expect(page.getByLabel('Primeira entrega de amanhã')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Dia fechado.', { exact: true })).toBeVisible();
  await expect(page.getByText('Nenhuma entrega para amanhã')).toBeVisible();
});

test('começo vazio: saldo, oferta que já existe, verba e teste aberto', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page, 'vazio-');
  await now(page).getByRole('button', { name: 'Colocar saldo' }).click();
  const balance = page.getByLabel('Saldo inicial da conta');
  await balance.fill('1.500');
  await balance.blur();
  await expect(page.getByText('Salvo', { exact: true })).toBeVisible();

  await page.goto('/hoje');
  await now(page).getByRole('button', { name: 'Cadastrar oferta' }).click();
  const dialog = page.getByRole('dialog', { name: 'Cadastrar oferta que já existe' });
  await dialog.getByRole('button', { name: 'Cadastrar' }).click();
  await expect(dialog.getByText('Dê um nome.')).toBeVisible();
  await expect(dialog.getByText('Confirme. Sem isso, a oferta não pode avançar.')).toBeVisible();
  await dialog.getByLabel('Nome da oferta').fill('Horta em Garrafa');
  await dialog.getByLabel('Preço do plano principal').fill('19,90');
  await dialog.getByLabel('Link da página').fill('loja.com/horta');
  await dialog.getByLabel('Não usa marca').check();
  await dialog.getByRole('button', { name: 'Cadastrar' }).click();
  await expect(page.getByRole('heading', { name: 'LT-001 Horta em Garrafa' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir teste' })).toBeVisible();

  await page.goto('/hoje');
  await now(page).getByRole('button', { name: 'Ver verba' }).click();
  await page.getByRole('button', { name: 'Renovar verba' }).click();
  await page.getByLabel('Valor da verba').fill('500');
  await page.getByRole('button', { name: 'Renovar', exact: true }).click();
  await expect(page.getByText('Verba de testes renovada')).toBeVisible();

  await page.goto('/hoje');
  await now(page).getByRole('button', { name: 'Abrir teste' }).click();
  const opening = page.getByRole('dialog', { name: 'Abrir teste' });
  await expect(opening.getByLabel('CPA máximo')).not.toHaveValue('');
  await opening.getByLabel('Orçamento').fill('100');
  await opening.getByRole('button', { name: 'Gravar regra e abrir teste' }).click();
  await expect(opening).toBeHidden();
  await expect(page.getByRole('button', { name: 'Dar veredito' })).toBeVisible();
  expect(page.url()).not.toContain('teste=1');
});

test('o manual abre de Hoje e o índice leva à parte certa', async ({ page }) => {
  await enter(page);
  await page.getByRole('link', { name: 'Manual' }).click();
  await expect(page.getByRole('heading', { name: 'Manual' })).toBeVisible();
  await page.getByRole('button', { name: 'Domingo' }).click();
  await expect(page.getByRole('heading', { name: 'Domingo' })).toBeInViewport();
  await page.getByRole('article').getByRole('link', { name: 'Hoje' }).click();
  await expect(page).toHaveURL(/hoje/);
});
