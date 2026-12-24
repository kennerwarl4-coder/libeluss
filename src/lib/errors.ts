// O banco manda a mensagem pronta em português, com o código em hint e detalhes em JSON.

type Raw = { message?: string; hint?: string | null; details?: string | null; code?: string };

export const NETWORK = 'Não salvou. Tentar de novo';

export class AppError extends Error {
  constructor(
    message: string,
    /** Código da regra, como PORTAO ou LIMITE. Vazio em falha de rede ou erro inesperado. */
    readonly code: string,
    readonly info: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

// Recusas do próprio Postgres que a pessoa consegue entender e resolver.
const constraints: [RegExp, string][] = [
  [/guarantee_days/, 'O consumidor tem 7 dias para desistir em compra online. Use 7 ou mais.'],
  [/checkout_url|assets_url/, 'O link precisa começar com http:// ou https://'],
  [/amount_cents|budget_cents/, 'Informe um valor maior que zero.'],
  [/max_cpa|est_price|price_cents/, 'Informe um preço maior que zero.'],
  [/goals_check/, 'A meta precisa de um alvo.'],
  [/closing_hour/, 'A hora vai de 0 a 23.'],
  [/weekly_day_goal/, 'A meta de dias vai de 1 a 7.'],
  [/_bp_check/, 'A porcentagem vai de 0 a 100.'],
  [/offer_items_check/, 'Este tipo de item precisa de preço.'],
];

function parseDetails(details: string | null | undefined): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(details ?? '{}');
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (import.meta.env.DEV) console.warn('Erro original:', error);
  const raw = (typeof error === 'object' && error !== null ? error : {}) as Raw;
  if (raw.code === 'P0001' && raw.hint) return new AppError(raw.message ?? NETWORK, raw.hint, parseDetails(raw.details));
  if (raw.code === 'PGRST116') return new AppError('Oferta não encontrada.', 'NAO_ENCONTRADA');
  if (raw.code === '23505' && /one_main_per_day/.test(raw.message ?? '')) return new AppError('Este dia já tem uma entrega principal.', 'PRINCIPAL');
  if (raw.code === '23514') {
    const known = constraints.find(([pattern]) => pattern.test(raw.message ?? ''));
    return new AppError(known?.[1] ?? 'Um dos valores não é aceito. Confira e tente de novo.', 'VALOR');
  }
  return new AppError(NETWORK, '');
}

export const missingItems = (error: AppError): string[] =>
  Array.isArray(error.info.faltam) ? error.info.faltam.map(String) : [];
