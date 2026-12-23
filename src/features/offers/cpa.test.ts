import { expect, it } from 'vitest';
import { netPerSale, targetCpa, withoutAdTax } from './cpa';

it('sem vendas, parte do preço médio dos planos menos a taxa', () => {
  expect(netPerSale(undefined, [1490, 2990], 99)).toEqual({ cents: 2141, estimated: true });
  expect(netPerSale({ orders: 0, net: 0 }, [990], 99)).toEqual({ cents: 891, estimated: true });
  expect(netPerSale(undefined, [], 99)).toBeNull();
});

it('com vendas, usa o histórico', () => {
  expect(netPerSale({ orders: 26, net: 55666 }, [1490, 2990], 99)).toEqual({ cents: 2141, estimated: false });
});

it('calcula o alvo e o valor equivalente no Gerenciador', () => {
  expect(targetCpa(2141)).toBe(1499);
  expect(withoutAdTax(25000, 1215)).toBe(22292);
});
