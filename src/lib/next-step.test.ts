import { describe, expect, it } from 'vitest';
import type { OfferRow } from './domain';
import { asLink } from './existing-offer';
import { needsIdeas, nextSteps } from './next-step';
import type { Delivery, Today } from './today';

const cash = { bank: 100000, reserve: 0, tax: 0, committed: 0, committed_tests: 0, committed_ads: 0, committed_bills: 0, available: 100000, available_tests: 50000, receivable: 0, ads_credit: 0 };
const base: Today = {
  day: '2026-12-30', closing_hour: 22, day_goal: 5, cash, contribution_7d: null, validated: 0, alerts: [], alerts_total: 0,
  deliveries: [], tasks: [], late: [], yesterday: [], closed: false, week_valid: 0, sidebar: [],
};
const delivery: Delivery = { id: 'e1', title: 'Gravar', is_main: true, status: 'a_fazer', proof: null, moved: null, blocker: null, postponed: 0, offer_id: null, code: null };
const ready = { id: 'o1', code: 'LT-001', name: 'Drywall', stage: 'pronta' } as const;
const making = { id: 'o2', code: 'LT-002', name: 'Horta', stage: 'producao' } as const;
const ids = (today: Partial<Today>, offers?: OfferRow[]) => nextSteps({ ...base, ...today }, offers).map((step) => step.id);
const idea = (id: string, stage: string, score: number | null = null) => ({ id, stage, score, status: 'ativa', name: id, lt_code: null, op_code: `OP-${id}` }) as OfferRow;

describe('próximo passo', () => {
  it('segue a ordem: números, veredito, entrega, pronta, em construção', () => {
    expect(
      ids({
        yesterday: [{ offer_id: 'o3', code: 'LT-003', name: 'X', saved: false, orders: null, gross_cents: null }],
        alerts: [{ severity: 1, kind: 'teste', title: 'LT-003: chegou ao ponto de veredito', offer_id: 'o3', action: 'Dar veredito' }],
        deliveries: [delivery],
        sidebar: [making, ready],
      }),
    ).toEqual(['numeros', 'veredito-LT-003', 'entrega-e1', 'teste-o1', 'avancar-o2']);
  });

  it('entrega bloqueada não é o próximo passo, e concluída leva ao fechamento', () => {
    expect(ids({ deliveries: [{ ...delivery, status: 'bloqueada' }], sidebar: [making] })).toEqual(['avancar-o2']);
    expect(ids({ deliveries: [{ ...delivery, status: 'concluida' }], sidebar: [making] })).toEqual(['fechar', 'avancar-o2']);
  });

  it('oferta pronta sem verba leva à verba; oferta que já virou entrega não repete', () => {
    expect(ids({ cash: { ...cash, available_tests: 0 }, sidebar: [ready] })).toEqual(['verba-o1']);
    expect(ids({ deliveries: [{ ...delivery, offer_id: 'o1' }], sidebar: [ready] })).toEqual(['entrega-e1']);
  });

  it('dia fechado só cobra números e vereditos', () => {
    expect(ids({ closed: true, sidebar: [ready], deliveries: [{ ...delivery, status: 'concluida' }] })).toEqual([]);
    expect(needsIdeas({ ...base, closed: true })).toBe(false);
  });

  it('começo vazio pede o saldo e depois a primeira oferta', () => {
    expect(ids({ cash: { ...cash, bank: 0 } }, [])).toEqual(['saldo', 'primeira']);
  });

  it('nas ideias, a mais adiantada e de maior nota vem primeiro', () => {
    expect(needsIdeas(base)).toBe(true);
    expect(needsIdeas({ ...base, sidebar: [ready] })).toBe(false);
    expect(ids({}, [idea('a', 'ideia'), idea('b', 'pesquisa', 40), idea('c', 'pesquisa', 75), idea('d', 'selecionada')])).toEqual(['ideia-d', 'ideia-c', 'ideias']);
  });
});

it('completa o endereço do link', () => {
  expect(asLink(' loja.com/x ')).toBe('https://loja.com/x');
  expect(asLink('http://a.com')).toBe('http://a.com');
  expect(asLink('')).toBe('');
});
