// Leitura do que foi digitado em Números do dia. Os valores daqui são prévia; o oficial é o do banco.
import type { Metric, MetricInput } from './finance';
import { formatAmount, formatMoney, parseMoney } from './money';

export const cellNames = ['orders', 'gross', 'fees', 'refunds', 'media'] as const;
export type CellName = (typeof cellNames)[number];
/** Texto de cada campo. feesTouched diz se a taxa é da pessoa ou só a sugestão. */
export type Cells = Record<CellName, string> & { feesTouched: boolean };

export const emptyCells: Cells = { orders: '', gross: '', fees: '', refunds: '', media: '', feesTouched: false };
export const cellsOf = (metric: Metric | undefined): Cells =>
  metric
    ? {
        orders: String(metric.orders),
        gross: formatAmount(metric.gross_cents),
        fees: formatAmount(metric.fees_cents),
        refunds: formatAmount(metric.refunds_cents),
        media: formatAmount(metric.media_cents),
        feesTouched: true,
      }
    : emptyCells;

const parseOrders = (text: string) => (/^\d{1,6}$/.test(text.trim()) ? Number(text) : undefined);

/** undefined é texto que não dá para ler; null é campo vazio. */
function readCell(name: CellName, text: string): number | null | undefined {
  if (text.trim() === '') return null;
  if (name === 'orders') return parseOrders(text);
  const result = parseMoney(text);
  return result.ok && (result.cents ?? 0) >= 0 ? result.cents : undefined;
}

export const suggestedFees = (cells: Cells, fee: number) => {
  const orders = parseOrders(cells.orders);
  return cells.feesTouched || orders === undefined ? null : orders * fee;
};

export type RowReading = { blank: boolean; bad: CellName[]; values: Record<CellName, number | null> };
export function readRow(cells: Cells, fee: number): RowReading {
  const bad: CellName[] = [];
  const values = { orders: null, gross: null, fees: null, refunds: null, media: null } as RowReading['values'];
  for (const name of cellNames) {
    const value = readCell(name, cells[name]);
    if (value === undefined) bad.push(name);
    else values[name] = value;
  }
  const blank = bad.length === 0 && cellNames.every((name) => values[name] === null);
  values.fees = suggestedFees(cells, fee) ?? values.fees;
  return { blank, bad, values };
}

export const toMetric = (offer: string, { values }: RowReading): MetricInput => ({
  offer_id: offer,
  orders: values.orders ?? 0,
  gross_cents: values.gross ?? 0,
  fees_cents: values.fees ?? 0,
  refunds_cents: values.refunds ?? 0,
  media_cents: values.media ?? 0,
});

/** Conta provisória, enquanto a pessoa digita. */
export function preview({ values }: RowReading, adTaxBp: number) {
  const media = values.media ?? 0;
  const adCost = media + Math.round((media * adTaxBp) / 10000);
  const orders = values.orders ?? 0;
  return {
    adCost,
    cpa: orders > 0 ? Math.round(adCost / orders) : null,
    contribution: (values.gross ?? 0) - (values.fees ?? 0) - (values.refunds ?? 0) - adCost,
  };
}

/** O que merece atenção antes de salvar. Nada aqui impede de salvar. */
export function warnings({ values, blank }: RowReading): string[] {
  if (blank) return [];
  return [
    (values.orders ?? 0) > 0 && !values.gross && 'Há vendas, mas o bruto está vazio.',
    values.media === null && 'A mídia está vazia e entra como zero.',
  ].filter((text) => typeof text === 'string');
}

/** Colar "26 582,40 300" ou uma linha de planilha. Três valores: vendas, bruto e mídia. Cinco: a linha inteira. */
export function parsePaste(text: string): { cells: Partial<Cells>; summary: string } | null {
  const clean = text.replace(/R\$[\s\u00a0]*/gi, '').trim();
  const parts = clean.split(/[\s\u00a0;]+/);
  const names: CellName[] | null =
    parts.length === 3 ? ['orders', 'gross', 'media'] : parts.length === 5 ? [...cellNames] : null;
  if (!names) return null;
  const cells: Partial<Cells> = {};
  const summary: string[] = [];
  const labels = { gross: 'bruto', fees: 'taxas', refunds: 'reembolsos', media: 'mídia' };
  for (const [index, name] of names.entries()) {
    const value = readCell(name, parts[index] ?? '');
    if (value === undefined || value === null) return null;
    cells[name] = name === 'orders' ? String(value) : formatAmount(value);
    summary.push(name === 'orders' ? `${value} vendas` : `${labels[name]} ${formatMoney(value)}`);
  }
  if (names.includes('fees')) cells.feesTouched = true;
  return { cells, summary: `Entendi: ${summary.join(', ')}` };
}
