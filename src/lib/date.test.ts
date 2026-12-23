import { expect, it } from 'vitest';
import { addDays, dayOf, daysBetween, formatDay } from './date';

it('soma dias passando de mês e de ano', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  expect(daysBetween('2026-12-28', '2027-02-25')).toBe(59);
});

it('usa o fuso da operação, não o do aparelho', () => {
  expect(dayOf('2026-12-24T02:30:00Z', 'America/Bahia')).toBe('2026-12-23');
  expect(dayOf('2026-12-24T03:30:00Z', 'America/Bahia')).toBe('2026-12-24');
});

it.each([
  ['2026-12-23', 'hoje'],
  ['2026-12-22', 'ontem'],
  ['2026-12-24', 'amanhã'],
  ['2026-12-20', 'há 3 dias'],
  ['2026-12-30', 'em 7 dias'],
  ['2026-12-10', '10 dez. 2026'],
  ['2027-02-25', '25 fev. 2027'],
])('%s vira %s', (day, text) => expect(formatDay(day, '2026-12-23')).toBe(text));
