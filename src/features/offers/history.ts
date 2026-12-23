import { priorityLabel, stageLabel, statusLabel, type LogEntry } from '@/lib/domain';
import { formatMoney } from '@/lib/money';

// Traduz o histórico automático do banco para frases.

const created: Record<string, string> = {
  offers: 'Oferta criada',
  offer_items: 'Item da composição criado',
  test_rounds: 'Teste aberto',
  daily_metrics: 'Números do dia registrados',
  transactions: 'Movimentação registrada',
};
const prefix: Record<string, string> = {
  offer_items: 'Item da composição',
  test_rounds: 'Teste',
  daily_metrics: 'Números do dia',
  transactions: 'Movimentação',
};
const fields: Record<string, string> = {
  name: 'nome', stage: 'etapa', status: 'situação', priority: 'prioridade', lt_code: 'código', mode: 'modo',
  next_action: 'próxima ação', next_action_due: 'data da próxima ação', blocker: 'bloqueio', review_on: 'data para rever',
  niche: 'nicho', subniche: 'subnicho', audience: 'público', problem: 'problema', desires: 'desejos', promise: 'promessa',
  mechanism: 'mecanismo', differentiators: 'diferenciais', arguments: 'argumentos', objections: 'objeções',
  product_idea: 'ideia do produto', market_notes: 'notas de mercado', legal_notes: 'notas do filtro jurídico',
  guarantee_days: 'garantia', est_price_cents: 'preço estimado', max_cpa_cents: 'CPA máximo', legal_ok: 'filtro jurídico',
  feasible_ok: 'filtro de execução', s_demand: 'evidência de demanda', s_pain: 'dor ou desejo', s_ticket: 'potencial de ticket',
  s_ease: 'facilidade de produção', s_diff: 'diferenciação', score: 'nota', price_cents: 'preço', checkout_url: 'link do checkout',
  active: 'ativo', position: 'posição', description: 'descrição', launched_on: 'data de lançamento', orders: 'vendas',
  gross_cents: 'bruto', fees_cents: 'taxas', refunds_cents: 'reembolsos', media_cents: 'mídia', ad_tax_cents: 'imposto do anúncio',
  net_cents: 'líquido', ad_cost_cents: 'custo de anúncio', self_funded: 'continua com o dinheiro das vendas', ended_on: 'encerramento',
  verdict: 'veredito', suggested: 'sugestão da regra', justification: 'justificativa', amount_cents: 'valor', note: 'observação',
  category: 'categoria', day: 'data',
};

function show(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return 'vazio';
  if (typeof value === 'boolean') return value ? 'sim' : 'não';
  if (field.endsWith('_cents') && typeof value === 'number') return formatMoney(value);
  const text = String(value);
  if (field === 'stage') return stageLabel[text as keyof typeof stageLabel] ?? text;
  if (field === 'status') return statusLabel[text as keyof typeof statusLabel] ?? text;
  if (field === 'priority') return priorityLabel[Number(text) as keyof typeof priorityLabel] ?? text;
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  return date ? `${date[3]}/${date[2]}/${date[1]}` : text;
}

export function describeChange({ entity, action, changes }: Pick<LogEntry, 'entity' | 'action' | 'changes'>): string {
  if (action === 'insert') return created[entity] ?? 'Registro criado';
  const parts = Object.entries(changes).flatMap(([field, change]) => {
    const label = fields[field];
    if (!label || !Array.isArray(change)) return [];
    return [`${label} de ${show(field, change[0])} para ${show(field, change[1])}`];
  });
  const text = parts.length > 0 ? parts.join('; ') : 'dados atualizados';
  const start = prefix[entity];
  return start ? `${start}: ${text}` : text.charAt(0).toUpperCase() + text.slice(1);
}
