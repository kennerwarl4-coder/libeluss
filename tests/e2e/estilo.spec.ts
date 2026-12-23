import { expect, test } from '@playwright/test';

for (const width of [360, 768, 1024, 1440]) {
  test(`em ${width} px não há rolagem horizontal nem pauta sobre texto`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/estilo');
    await page.getByRole('heading', { name: 'Estilo' }).waitFor();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);

    // Todo texto dentro de folha com pauta precisa de um fundo sólido antes de chegar à folha.
    const naked = await page.evaluate(() => {
      const found: string[] = [];
      for (const sheet of document.querySelectorAll('[data-paper=ruled], [data-paper=grid]')) {
        const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const text = walker.currentNode.textContent?.trim();
          if (!text) continue;
          let element = walker.currentNode.parentElement;
          let covered = false;
          while (element && element !== sheet && !covered) {
            const style = getComputedStyle(element);
            covered = style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.position === 'absolute';
            element = element.parentElement;
          }
          if (!covered) found.push(text);
        }
      }
      return found;
    });
    expect(naked).toEqual([]);
  });
}

test('algarismos da tabela variam menos de 0,6 px', async ({ page }) => {
  await page.goto('/estilo');
  const widths = await page.evaluate(async () => {
    await document.fonts.load('600 22px Caveat', '0123456789');
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return [];
    context.font = '600 22px Caveat';
    return [...'0123456789'].map((digit) => context.measureText(digit).width);
  });
  expect(widths).toHaveLength(10);
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.6);
});

test('campo de dinheiro soma, mantém o texto inválido e distingue vazio de zero', async ({ page }) => {
  await page.goto('/estilo');
  const price = page.getByLabel('Preço');
  await price.fill('12,90+3');
  await price.press('Tab');
  await expect(price).toHaveValue('15,90');
  await price.fill('1.2.3');
  await price.press('Tab');
  await expect(price).toHaveValue('1.2.3');
  await expect(page.getByText('Valor não reconhecido')).toBeVisible();

  const media = page.getByLabel('Mídia');
  await expect(page.getByText('Valor guardado: vazio')).toBeVisible();
  await media.fill('0');
  await media.press('Enter');
  await expect(media).toHaveValue('0,00');
  await expect(page.getByText('Valor guardado: vazio')).toHaveCount(0);
});

test('diálogo prende o foco e devolve ao fechar', async ({ page }) => {
  await page.goto('/estilo');
  const opener = page.getByRole('button', { name: 'Abrir diálogo' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Avançar para Selecionada' });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('modo legível tira a pauta e continua ligado ao recarregar', async ({ page }) => {
  await page.goto('/estilo');
  await page.getByLabel('Modo legível').check();
  await page.reload();
  await expect(page.getByLabel('Modo legível')).toBeChecked();
  const image = await page.locator('[data-paper=ruled]').evaluate((element) => getComputedStyle(element).backgroundImage);
  expect(image).toBe('none');
});

test('conta do número abre com teclado e aviso permite desfazer', async ({ page }) => {
  await page.goto('/estilo');
  const stat = page.getByRole('button', { name: /caixa disponível/ });
  await stat.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Saldo em conta − reserva')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('Saldo em conta − reserva')).toBeHidden();

  await page.getByRole('button', { name: 'Aviso com desfazer' }).click();
  await page.getByRole('button', { name: 'Desfazer', exact: true }).click();
  await expect(page.getByText('Tarefa reaberta')).toBeVisible();
});
