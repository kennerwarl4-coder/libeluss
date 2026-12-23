// Nomes do banco e como eles aparecem na tela.

export const stages = [
  'ideia', 'pesquisa', 'selecionada', 'estruturacao', 'producao', 'pronta', 'validacao', 'otimizacao', 'validada',
] as const;
export type Stage = (typeof stages)[number];

export const stageLabel: Record<Stage, string> = {
  ideia: 'Ideia',
  pesquisa: 'Pesquisa',
  selecionada: 'Selecionada',
  estruturacao: 'Estruturação',
  producao: 'Produção',
  pronta: 'Pronta',
  validacao: 'Validação',
  otimizacao: 'Otimização',
  validada: 'Validada',
};
export const reached = (stage: Stage, target: Stage) => stages.indexOf(stage) >= stages.indexOf(target);
/** Próxima etapa que se alcança por portão. De Pronta em diante, só por teste e veredito. */
export const nextStage = (stage: Stage): Stage | null =>
  reached(stage, 'pronta') ? null : (stages[stages.indexOf(stage) + 1] ?? null);

export const statusLabel = { ativa: 'Ativa', pausada: 'Pausada', descartada: 'Descartada', arquivada: 'Arquivada' };
export type Status = keyof typeof statusLabel;

export const priorityLabel = { 1: 'Alta', 2: 'Normal', 3: 'Baixa' } as const;
export type Priority = keyof typeof priorityLabel;

export const itemKinds = {
  plano: 'Planos',
  entregavel: 'Entregáveis',
  bonus: 'Bônus',
  order_bump: 'Order bumps',
  upsell: 'Upsells',
  downsell: 'Downsells',
};
export type ItemKind = keyof typeof itemKinds;

export const fronts = {
  produto: 'Produto',
  pagina: 'Página',
  criativos: 'Criativos',
  infraestrutura: 'Infraestrutura',
  revisao: 'Revisão final',
};
export type Front = keyof typeof fronts;

export const assetKinds = {
  pagina: 'Página',
  checkout: 'Checkout',
  entrega: 'Entrega',
  dominio: 'Domínio',
  repositorio: 'Repositório',
  documento: 'Documento',
  material: 'Material',
  criativo: 'Criativo',
  evidencia: 'Evidência',
  concorrente: 'Concorrente',
  outro: 'Outro',
};
export type AssetKind = keyof typeof assetKinds;

export const noteKinds = {
  decisao: 'Decisão',
  alteracao: 'Alteração',
  problema: 'Problema',
  aprendizado: 'Aprendizado',
  hipotese: 'Hipótese',
  melhoria: 'Melhoria',
};
export type NoteKind = keyof typeof noteKinds;

export const options = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

export type OfferRow = {
  id: string;
  op_code: string;
  lt_code: string | null;
  name: string;
  stage: Stage;
  status: Status;
  priority: Priority;
  next_action: string | null;
  next_action_due: string | null;
  blocker: string | null;
  legal_ok: boolean | null;
  score: number | null;
  stage_since: string;
  review_on: string | null;
};

export type TextColumn =
  | 'niche' | 'subniche' | 'audience' | 'problem' | 'desires' | 'promise' | 'mechanism' | 'differentiators'
  | 'arguments' | 'objections' | 'product_idea' | 'market_notes' | 'legal_notes';
export type ScoreColumn = 's_demand' | 's_pain' | 's_ticket' | 's_ease' | 's_diff';

export type Item = {
  id: string;
  kind: ItemKind;
  name: string;
  price_cents: number | null;
  checkout_url: string | null;
  active: boolean;
  position: number;
  description: string | null;
};
export type Check = {
  id: string;
  front: Front;
  label: string;
  essential: boolean;
  done_at: string | null;
  proof: string | null;
  position: number;
};
export type Asset = {
  id: string;
  kind: AssetKind;
  title: string;
  url: string;
  price_cents: number | null;
  created_at: string;
};
export type Note = {
  id: string;
  kind: NoteKind;
  body: string;
  evidence: string | null;
  hypothesis: 'aberta' | 'confirmada' | 'rejeitada' | null;
  is_override: boolean;
  day: string;
  created_at: string;
};
export type OfferTask = { id: string; title: string; kind: string; status: string; planned_for: string | null };

export type Offer = OfferRow &
  Record<TextColumn, string | null> &
  Record<ScoreColumn, number | null> & {
    feasible_ok: boolean | null;
    guarantee_days: number | null;
    est_price_cents: number | null;
    max_cpa_cents: number | null;
    offer_items: Item[];
    checklist_items: Check[];
    assets: Asset[];
    notes: Note[];
    tasks: OfferTask[];
  };

/** Campos que o banco deixa a tela gravar direto. */
export type OfferPatch = Partial<
  Record<TextColumn, string | null> &
    Record<ScoreColumn, number | null> &
    Pick<Offer, 'name' | 'priority' | 'next_action' | 'next_action_due' | 'blocker' | 'legal_ok' | 'feasible_ok'> &
    Pick<Offer, 'guarantee_days' | 'est_price_cents' | 'max_cpa_cents'>
>;

export type Workspace = {
  id: string;
  timezone: string;
  ad_tax_bp: number;
  fee_per_order_cents: number;
  wip_research: number;
  wip_selected: number;
  wip_build: number;
  wip_ready: number;
  wip_prove: number;
};
export type GateItem = { item: string; ok: boolean; locked: boolean };
export type OfferResult = { id: string; orders: number | null; net: number | null; contribution: number };
export type Result = { has_data: boolean; offers: OfferResult[] };
export type Today = { day: string };
export type LogEntry = { id: number; entity: string; action: string; changes: Record<string, unknown>; at: string };

export const codeOf = (offer: Pick<OfferRow, 'lt_code' | 'op_code'>) => offer.lt_code ?? offer.op_code;
