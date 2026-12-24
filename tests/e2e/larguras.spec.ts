import { expect, test } from '@playwright/test';
import { enter } from './entrar';

for (const width of [360, 768, 1024, 1440]) {
  test(`telas em ${width} px não rolam para o lado`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await enter(page);
    const paths = [
      '/hoje',
      '/ofertas', '/ofertas?ver=esteira', '/ofertas?ver=oportunidades', '/ofertas/LT-001', '/ofertas/LT-001?aba=estrategia',
      '/ofertas/LT-001?aba=composicao', '/ofertas/LT-001?aba=producao', '/ofertas/LT-001?aba=diario', '/ofertas/LT-001?aba=resultados',
      '/financas', '/financas?ver=resultado', '/financas?ver=movimentacoes', '/financas?ver=testes', '/ajustes',
    ];
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, path).toBe(0);
      const tab = page.getByRole('tab', { selected: true });
      if (await tab.count()) await expect(tab, path).toBeInViewport({ ratio: 0.98 });
    }
  });
}
