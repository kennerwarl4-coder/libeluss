import { describe, expect, it } from 'vitest';
import { formatLong } from './date';
import { countChores, offerSearch, withoutOfferSearch } from './today';

describe('tela Hoje', () => {
  it('conta só o que falta', () => {
    expect(countChores([{ kind: 'rotina', status: 'a_fazer' }, { kind: 'rotina', status: 'a_fazer' }, { kind: 'tarefa', status: 'a_fazer' }])).toBe('2 rotinas e 1 tarefa');
    expect(countChores([{ kind: 'rotina', status: 'concluida' }, { kind: 'tarefa', status: 'bloqueada' }])).toBe('1 tarefa');
    expect(countChores([])).toBe('Nenhuma pendente');
  });

  it('acha a oferta depois do @', () => {
    expect(offerSearch('Gravar criativo @dry')).toBe('dry');
    expect(offerSearch('@')).toBe('');
    expect(offerSearch('mandar para a@b.com')).toBeNull();
    expect(withoutOfferSearch('Gravar criativo @dry')).toBe('Gravar criativo');
  });

  it('escreve a data por extenso', () => {
    expect(formatLong('2026-12-23')).toBe('Quarta, 23 de dezembro');
    expect(formatLong('2027-03-01')).toBe('Segunda, 1 de março');
  });
});
