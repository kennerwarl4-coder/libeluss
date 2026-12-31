import { expect, test } from '@playwright/test';
import { enter, lastMonday } from './entrar';

for (const width of [360, 1440]) {
  test(`o sistema vazio abre todas as telas e aceita a primeira oferta, em ${width} px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await enter(page, 'vazio-');
    const paths = [
      '/hoje', '/ofertas', '/ofertas?ver=esteira', '/ofertas?ver=oportunidades', '/financas', '/financas?ver=resultado', '/financas?ver=movimentacoes',
      '/financas?ver=testes', '/planejamento', '/planejamento?ver=metas', '/planejamento?ver=revisoes', `/planejamento/semana/${lastMonday()}`, '/manual', '/ofertas?novo=1', '/ajustes',
    ];
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeAttached();
      await page.waitForTimeout(400);
      await expect(page.getByText('Drywall')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0);
      await page.screenshot({ path: `test-results/vazio/${width}-${path.replace(/\W+/g, '-')}.png`, fullPage: true });
    }
    const balance = page.getByLabel('Saldo inicial da conta');
    await balance.fill('1.500');
    await balance.blur();
    await expect(page.getByText('Salvo', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'anotar' }).click();
    await page.getByLabel('Nome da ideia').fill('Primeira ideia');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Ideia salva')).toBeVisible();
    await page.goto('/ofertas?ver=oportunidades');
    await expect(page.getByText('Primeira ideia').first()).toBeVisible();
    await page.goto('/financas');
    await expect(page.getByText(/1\.500,00/).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}
