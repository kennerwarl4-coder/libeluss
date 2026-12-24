import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const PASSWORD = 'uma-senha-longa';

test('criar conta abre o sistema, e a conta serve para entrar de novo', async ({ page }) => {
  const email = `${randomUUID()}@teste.local`;
  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill('curta');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Use pelo menos 8 caracteres.')).toBeVisible();
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByRole('link', { name: 'Faça em Drywall' })).toBeVisible({ timeout: 20_000 });

  await page.getByRole('link', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Sair' }).click();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText('Este e-mail já tem conta.')).toBeVisible();

  await page.getByRole('button', { name: 'Já tenho conta' }).click();
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('link', { name: 'Faça em Drywall' })).toBeVisible();
});

test('com confirmação ligada, avisa para abrir o e-mail', async ({ page }) => {
  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByLabel('E-mail').fill(`confirmar-${randomUUID()}@teste.local`);
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByRole('status')).toContainText('Abra o link');
});

test('esqueci a senha: o link recebido troca a senha', async ({ page, request }) => {
  const email = `${randomUUID()}@teste.local`;
  await page.goto('/entrar');
  await page.getByRole('button', { name: 'Esqueci a senha' }).click();
  await page.getByLabel('E-mail').fill(email);
  await page.getByRole('button', { name: 'Enviar link' }).click();
  await expect(page.getByRole('status')).toContainText('o link para trocar a senha');

  // O link do e-mail volta ao sistema com a sessão no endereço
  const reply = await request.post('http://127.0.0.1:54330/auth/v1/token?grant_type=password', { data: { email, password: 'teste' } });
  const session = (await reply.json()) as { access_token: string };
  await page.goto('about:blank');
  await page.goto(`/entrar#access_token=${session.access_token}&refresh_token=${email}&expires_in=86400&token_type=bearer&type=recovery`);
  await expect(page.getByRole('heading', { name: 'Nova senha' })).toBeVisible();
  await page.getByLabel('Senha').fill(PASSWORD);
  await page.getByRole('button', { name: 'Salvar senha' }).click();
  await expect(page.getByRole('link', { name: 'Faça em Drywall' })).toBeVisible({ timeout: 20_000 });

  const old = await request.post('http://127.0.0.1:54330/auth/v1/token?grant_type=password', { data: { email, password: 'teste' } });
  expect(old.status()).toBe(400);
});
