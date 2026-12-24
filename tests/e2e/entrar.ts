import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

/** Cada teste entra com um e-mail novo e ganha um banco só dele. */
export async function enter(page: Page) {
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(`${randomUUID()}@teste.local`);
  await page.getByLabel('Senha').fill('teste');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Entregas' })).toBeVisible({ timeout: 20_000 });
}
