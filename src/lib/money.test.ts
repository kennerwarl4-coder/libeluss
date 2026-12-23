import { describe, expect, it } from 'vitest';
import { formatAmount, formatMoney, parseMoney } from './money';

const cents = (text: string) => {
  const result = parseMoney(text);
  return result.ok ? result.cents : 'erro';
};

describe('parseMoney', () => {
  it.each([
    ['1234', 123400],
    ['1234,5', 123450],
    ['12,9', 1290],
    ['12.9', 1290],
    ['12.90', 1290],
    ['1.234', 123400],
    ['1.234,50', 123450],
    ['1.234.567,89', 123456789],
    ['12,90+3', 1590],
    ['12,90 + 3 + 0,10', 1600],
    ['R$ 1.234,56', 123456],
    ['0', 0],
    ['0,01', 1],
    ['-40', -4000],
    ['−R$ 40,00', -4000],
    ['0,1+0,2', 30],
  ])('%s', (text, expected) => expect(cents(text)).toBe(expected));

  it('vazio é diferente de zero', () => {
    expect(cents('')).toBeNull();
    expect(cents('  ')).toBeNull();
    expect(cents('0')).toBe(0);
  });

  it.each([
    'abc', '1.2.3', '12..5', '1,2,3', '1.23,4', '12,345', '1,234.50', '12 30', '12,90+', '+3', '0.123', '1234.567',
    '-10+5', '12,', ',5', '99999999999999999',
  ])('recusa %s', (text) => expect(cents(text)).toBe('erro'));
});

describe('formatos', () => {
  it('mostra reais com milhar, centavos e sinal de menos', () => {
    expect(formatMoney(123456)).toBe('R$\u00a01.234,56');
    expect(formatMoney(-4000)).toBe('−R$\u00a040,00');
    expect(formatMoney(5)).toBe('R$\u00a00,05');
    expect(formatAmount(123456789)).toBe('1.234.567,89');
    expect(formatAmount(-90)).toBe('−0,90');
  });

  it('o que o campo mostra volta a ser o mesmo valor', () => {
    for (const value of [0, 1, 99, 100, 99999, 100000, 123456789, -4000]) {
      expect(cents(formatAmount(value))).toBe(value);
    }
  });
});
