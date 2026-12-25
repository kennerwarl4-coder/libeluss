import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

/** Cada teste entra com um e-mail novo e ganha um banco só dele. Com o prefixo "vazio-", sem as ofertas de exemplo. */
export async function enter(page: Page, prefix = '') {
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(`${prefix}${randomUUID()}@teste.local`);
  await page.getByLabel('Senha').fill('teste');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Entregas' })).toBeVisible({ timeout: 20_000 });
}

/** Dia da operação, tantos dias à frente ou, com número negativo, para trás. */
export function dayFrom(count: number) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bahia' }).format(new Date());
  const date = new Date(`${today}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
/** Segunda-feira da semana passada: a revisão dela está sempre aberta. */
export function lastMonday() {
  const weekday = new Date(`${dayFrom(0)}T12:00:00Z`).getUTCDay();
  return dayFrom(-((weekday + 6) % 7) - 7);
}
