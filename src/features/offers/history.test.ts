import { expect, it } from 'vitest';
import { describeChange } from './history';

it('escreve as mudanças em português', () => {
  expect(describeChange({ entity: 'offers', action: 'insert', changes: { criado: true } })).toBe('Oferta criada');
  expect(describeChange({ entity: 'offers', action: 'update', changes: { stage: ['pesquisa', 'selecionada'] } })).toBe(
    'Etapa de Pesquisa para Selecionada',
  );
  expect(
    describeChange({ entity: 'offer_items', action: 'update', changes: { price_cents: [1490, 1990], active: [true, false] } }),
  ).toBe('Item da composição: preço de R$\u00a014,90 para R$\u00a019,90; ativo de sim para não');
  expect(describeChange({ entity: 'offers', action: 'update', changes: { next_action_due: [null, '2026-12-24'] } })).toBe(
    'Data da próxima ação de vazio para 24/12/2026',
  );
});
