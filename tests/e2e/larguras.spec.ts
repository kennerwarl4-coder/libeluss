import { expect, test } from '@playwright/test';
import { enter, lastMonday } from './entrar';

for (const width of [360, 768, 1024, 1440]) {
  test(`telas em ${width} px não rolam para o lado`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    test.setTimeout(60_000);
    await enter(page);
    const wide = await page.getByRole('navigation', { name: 'Principal' }).locator('a, button').evaluateAll((items) =>
      items.filter((item) => {
        const range = document.createRange();
        range.selectNodeContents(item);
        const box = item.getBoundingClientRect();
        const text = range.getBoundingClientRect();
        return box.width > 0 && !item.querySelector('svg.absolute') && (text.left < box.left || text.right > box.right);
      }).map((item) => item.textContent),
    );
    expect(wide, 'nomes que não cabem na barra').toEqual([]);
    const paths = [
      '/hoje',
      '/ofertas', '/ofertas?ver=esteira', '/ofertas?ver=oportunidades', '/ofertas/LT-001', '/ofertas/LT-001?aba=estrategia',
      '/ofertas/LT-001?aba=composicao', '/ofertas/LT-001?aba=producao', '/ofertas/LT-001?aba=diario', '/ofertas/LT-001?aba=resultados',
      '/financas', '/financas?ver=resultado', '/financas?ver=movimentacoes', '/financas?ver=testes', '/planejamento', '/planejamento?ver=metas',
      '/planejamento?ver=revisoes', `/planejamento/semana/${lastMonday()}`, '/ajustes', '/manual',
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
