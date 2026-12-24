// Nomes e formatos do dinheiro e dos testes. As fórmulas moram no banco.
import { formatMoney } from './money';

export type Cash = {
  bank: number;
  reserve: number;
  tax: number;
  committed: number;
  committed_tests: number;
  committed_ads: number;
  committed_bills: number;
  available: number;
  available_tests: number;
  receivable: number;
  ads_credit: number;
};

export type OfferResult = {
  id: string;
  code: string;
  name: string;
  orders: number | null;
  gross: number | null;
  net: number | null;
  ads: number | null;
  direct_cost: number;
  contribution: number;
};
export type Result = {
  has_data: boolean;
  orders: number | null;
  gross: number | null;
  fees: number | null;
  refunds: number | null;
  net: number | null;
  ads: number | null;
  direct_cost: number | null;
  contribution: number | null;
  general: number;
  operating: number;
  tax: number;
  profit: number;
  offers: OfferResult[];
};

export const verdictLabel = { validar: 'Validar', otimizar: 'Otimizar', pausar: 'Pausar', descartar: 'Descartar' };
export type Verdict = keyof typeof verdictLabel;

export const suggestionText = {
  em_andamento: 'Em andamento',
  parar: 'Pare e confira checkout, página e rastreio',
  descartar: 'A regra sugere descartar',
  otimizar: 'A regra sugere otimizar',
  continuar: 'Já se pagou. Continue com o dinheiro das vendas',
  validar: 'Cumpriu a regra para validar',
};
export type Suggestion = keyof typeof suggestionText;

export type Round = {
  id: string;
  offer_id: string;
  number: number;
  budget_cents: number;
  max_cpa_cents: number;
  variable: string | null;
  started_on: string;
  self_funded: boolean;
  ended_on: string | null;
  verdict: Verdict | null;
  suggested: Suggestion | null;
  justification: string | null;
  orders: number;
  net_cents: number;
  spent_cents: number;
  days_running: number;
  recovery: number | null;
  cpa_cents: number | null;
  suggestion: Suggestion;
};
export const openRound = (rounds: readonly Round[] | undefined) => rounds?.find((round) => round.ended_on === null);

export type Metric = {
  offer_id: string;
  day: string;
  orders: number;
  gross_cents: number;
  fees_cents: number;
  refunds_cents: number;
  media_cents: number;
  net_cents: number;
  ad_cost_cents: number;
};
export type MetricInput = Pick<Metric, 'offer_id' | 'orders' | 'gross_cents' | 'fees_cents' | 'refunds_cents' | 'media_cents'>;

/** Tipos que a pessoa escolhe. Ajuste só nasce da conferência de saldo. */
export const txKinds = {
  saque_plataforma: 'Saque da plataforma',
  pagamento_anuncio: 'Pagamento de anúncio',
  despesa: 'Despesa',
  imposto: 'Imposto',
  retirada: 'Retirada pessoal',
  aporte: 'Dinheiro colocado na empresa',
};
export type TxKind = keyof typeof txKinds;
export const allTxKinds = { ...txKinds, ajuste_entrada: 'Ajuste para mais', ajuste_saida: 'Ajuste para menos' };
export type AnyTxKind = keyof typeof allTxKinds;

export type Tx = {
  id: string;
  kind: AnyTxKind;
  status: 'prevista' | 'confirmada' | 'estornada';
  amount_cents: number;
  signed_cents: number;
  day: string;
  category: string;
  note: string | null;
  offer_id: string | null;
};

export type Account = { id: string; kind: 'banco' | 'plataforma' | 'anuncios'; name: string; initial_cents: number };

/** 0,725 vira 73%. */
export const formatShare = (share: number) => `${Math.round(share * 100)}%`;
/** 1215 pontos-base vira 12,15%. */
export const formatBasis = (bp: number) => `${(bp / 100).toFixed(2).replace('.', ',')}%`;

/** A regra do teste por extenso, com os valores deste teste. É só leitura: quem aplica é o banco. */
export function ruleLines(budget: number, maxCpa: number): string[] {
  return [
    `Gastou ${formatMoney(3 * maxCpa)} (3 vezes o CPA máximo) sem nenhuma venda: parar e conferir.`,
    `Gastou ${formatMoney(budget)} e recuperou menos de ${formatMoney(Math.round(budget / 2))} (50%): descartar.`,
    `Gastou ${formatMoney(budget)} e recuperou de 50% a 99%: otimizar.`,
    `Recuperou 100% do gasto: continuar com o dinheiro das vendas.`,
    `25 vendas, 7 dias e CPA de até ${formatMoney(Math.round(maxCpa * 0.7))} (70% do máximo): validar.`,
  ];
}
