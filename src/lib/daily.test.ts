import { describe, expect, it } from 'vitest';
import { cellsOf, emptyCells, parsePaste, preview, readRow, toMetric, warnings } from './daily';
import type { Round } from './finance';
import { missingDays } from './missing';

const row = (cells: Partial<typeof emptyCells>) => readRow({ ...emptyCells, ...cells }, 99);

describe('números do dia', () => {
  it('sugere a taxa por venda até a pessoa digitar a dela', () => {
    expect(row({ orders: '26' }).values.fees).toBe(2574);
    expect(row({ orders: '26', fees: '10', feesTouched: true }).values.fees).toBe(1000);
    expect(row({ orders: '26', fees: '', feesTouched: true }).values.fees).toBeNull();
  });

  it('linha vazia é "sem dados" e não vira zero', () => {
    expect(row({}).blank).toBe(true);
    expect(row({ orders: '0' }).blank).toBe(false);
  });

  it('acusa texto ilegível e valor negativo', () => {
    expect(row({ orders: '2,5' }).bad).toEqual(['orders']);
    expect(row({ gross: '1.2.3', media: '-10' }).bad).toEqual(['gross', 'media']);
  });

  it('R$ 100 de mídia custam R$ 112,15 com imposto', () => {
    const reading = row({ orders: '10', gross: '149,00', media: '100' });
    expect(preview(reading, 1215)).toEqual({ adCost: 11215, cpa: 1122, contribution: 14900 - 990 - 11215 });
    expect(preview(row({ media: '100' }), 1215).cpa).toBeNull();
  });

  it('avisa sobre venda sem bruto e mídia vazia, sem bloquear', () => {
    expect(warnings(row({ orders: '3' }))).toHaveLength(2);
    expect(warnings(row({}))).toHaveLength(0);
  });

  it('distribui o que foi colado', () => {
    expect(parsePaste('26 582,40 300')?.cells).toEqual({ orders: '26', gross: '582,40', media: '300,00' });
    expect(parsePaste('26\tR$ 1.582,40\t25,74\t0\t300')?.cells).toMatchObject({ gross: '1.582,40', fees: '25,74', feesTouched: true });
    expect(parsePaste('582,40')).toBeNull();
    expect(parsePaste('abc 1 2')).toBeNull();
  });

  it('ida e volta do banco não muda nada', () => {
    const input = { offer_id: 'a', orders: 2, gross_cents: 2980, fees_cents: 198, refunds_cents: 0, media_cents: 5000 };
    const saved = { ...input, day: '2026-12-20', net_cents: 0, ad_cost_cents: 0 };
    expect(toMetric('a', readRow(cellsOf(saved), 99))).toEqual(input);
  });
});

describe('dias sem números', () => {
  const round = (started_on: string, ended_on: string | null) => ({ offer_id: 'a', started_on, ended_on }) as Round;

  it('conta do começo do teste até ontem', () => {
    const days = missingDays([{ id: 'a', stage: 'validacao' }], [round('2026-12-20', null)], [{ offer_id: 'a', day: '2026-12-21' }], '2026-12-01', '2026-12-31', '2026-12-24');
    expect(days.map((item) => item.day)).toEqual(['2026-12-20', '2026-12-22', '2026-12-23']);
  });

  it('teste encerrado para de cobrar, oferta validada continua', () => {
    const closed = [round('2026-12-10', '2026-12-12')];
    const count = (stage: string) => missingDays([{ id: 'a', stage }], closed, [], '2026-12-01', '2026-12-31', '2026-12-15').length;
    expect(count('otimizacao')).toBe(2);
    expect(count('validada')).toBe(5);
  });
});
