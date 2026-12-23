// Sugestões para preencher o CPA máximo. São prévia: o valor que vale é o gravado no banco.

/** Receita líquida média por venda. Com vendas, usa o histórico; sem vendas, o preço médio dos planos menos a taxa. */
export function netPerSale(
  history: { orders: number | null; net: number | null } | undefined,
  planPrices: number[],
  feeCents: number,
): { cents: number; estimated: boolean } | null {
  if (history?.orders && history.net !== null) {
    return { cents: Math.round(history.net / history.orders), estimated: false };
  }
  if (planPrices.length === 0) return null;
  const average = planPrices.reduce((sum, price) => sum + price, 0) / planPrices.length;
  return { cents: Math.round(average) - feeCents, estimated: true };
}

/** CPA alvo: 70% do máximo, o limite para validar. */
export const targetCpa = (maxCents: number) => Math.round((maxCents * 70) / 100);

/** O mesmo custo como aparece no Gerenciador, sem o imposto do anúncio. */
export const withoutAdTax = (cents: number, taxBp: number) => Math.round((cents * 10_000) / (10_000 + taxBp));
