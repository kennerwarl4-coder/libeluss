import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';
import { goalsInTheWay, pace, type Goal } from './planning';

const goal = (patch: Partial<Goal>): Goal => ({
  id: 'a',
  kind: 'meta',
  title: 'Meta',
  metric: 'vereditos',
  target_value: 3,
  manual_value: null,
  current_value: 1,
  unit: '',
  starts_on: '2026-12-28',
  due_on: '2027-02-25',
  criterion: 'x',
  status: 'ativa',
  ...patch,
});

describe('metas', () => {
  it('diz o ritmo', () => {
    expect(pace(goal({}), '2027-01-16')).toBe('faltam 2 em 40 dias');
    expect(pace(goal({ current_value: 2 }), '2027-02-24')).toBe('falta 1 em 1 dia');
    expect(pace(goal({ current_value: 3 }), '2027-01-01')).toBe('alvo atingido');
    expect(pace(goal({}), '2027-03-01')).toBe('prazo passou, faltam 2');
    expect(pace(goal({ metric: 'reserva', target_value: 100000, current_value: 36000 }), '2027-02-15')).toBe('faltam R$\u00a0640,00 em 10 dias');
  });

  it('barra a quarta meta do mês, sem contar marcos', () => {
    const three = ['a', 'b', 'c'].map((id) => goal({ id }));
    expect(goalsInTheWay(three, '2027-02-26', '2027-03-30')).toHaveLength(3);
    expect(goalsInTheWay(three, '2027-03-01', '2027-03-30')).toHaveLength(0);
    expect(goalsInTheWay(three, '2027-01-01', '2027-01-30', 'a')).toHaveLength(0);
    expect(goalsInTheWay([goal({}), goal({ id: 'b' }), goal({ id: 'c', kind: 'marco' })], '2027-01-01', '2027-01-30')).toHaveLength(0);
  });
});

describe('CSV', () => {
  it('protege separador, aspas e fórmula', () => {
    const text = toCsv(['a', 'b'], [['x;y', 'diz "oi"'], ['=SOMA(1)', '-1,50']]);
    expect(text).toBe('\ufeffa;b\r\n"x;y";"diz ""oi"""\r\n\'=SOMA(1);-1,50\r\n');
  });
});
