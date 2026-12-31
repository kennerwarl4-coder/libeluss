import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { NextAction } from '@/components/app/NextAction';
import { Empty } from '@/components/ui/Feedback';
import { SelectField } from '@/components/ui/SelectField';
import { Amount, Table, type Column } from '@/components/ui/Table';
import { useDay, useDaysSince } from '@/lib/day';
import { countDays, formatDay } from '@/lib/date';
import { options, priorityLabel, stageLabel, stages, statusLabel, type OfferRow, type Status } from '@/lib/domain';
import { reasonsQuery, recentResultQuery } from '@/lib/queries';

const ALL = 'todas';
const all = { value: ALL, label: 'Todas' };

export function ListView({ offers }: { offers: OfferRow[] }) {
  const day = useDay();
  const daysSince = useDaysSince();
  const [params, setParams] = useSearchParams();
  const result = useQuery(recentResultQuery(day));

  const status = (Object.keys(statusLabel) as Status[]).find((name) => name === params.get('situacao')) ?? 'ativa';
  const stage = params.get('etapa') ?? ALL;
  const priority = params.get('prioridade') ?? ALL;
  function filter(name: string, value: string, standard: string) {
    const next = new URLSearchParams(params);
    if (value === standard) next.delete(name);
    else next.set(name, value);
    setParams(next, { replace: true });
  }

  const active = status === 'ativa';
  // Com poucas ofertas, os filtros só ocupam espaço.
  const filtered = !active || stage !== ALL || priority !== ALL;
  const showFilters = filtered || offers.some((offer) => offer.status !== 'ativa') || offers.filter((offer) => offer.lt_code).length > 5;
  // Fora das ativas entram também as oportunidades descartadas, para o motivo não se perder.
  const rows = offers
    .filter((offer) => (active ? offer.lt_code !== null : true) && offer.status === status)
    .filter((offer) => stage === ALL || offer.stage === stage)
    .filter((offer) => priority === ALL || String(offer.priority) === priority)
    .sort((a, b) => a.priority - b.priority || stages.indexOf(b.stage) - stages.indexOf(a.stage));

  const reasons = useQuery({ ...reasonsQuery(rows.map((row) => row.id)), enabled: !active && rows.length > 0 });
  const contribution = (id: string) => result.data?.offers.find((offer) => offer.id === id)?.contribution ?? null;

  const columns: Column<OfferRow>[] = [
    { key: 'code', label: 'Código', cell: (offer) => offer.lt_code ?? offer.op_code },
    {
      key: 'name',
      label: 'Nome',
      cell: (offer) => (
        <Link
          to={`/ofertas/${offer.lt_code ?? offer.op_code}`}
          className="inline-block py-2.5 underline decoration-line underline-offset-4"
        >
          {offer.name}
        </Link>
      ),
    },
    { key: 'stage', label: 'Etapa', cell: (offer) => stageLabel[offer.stage] },
    active
      ? { key: 'days', label: 'Na etapa', cell: (offer) => countDays(daysSince(offer.stage_since)) }
      : {
          key: 'review',
          label: 'Rever',
          cell: (offer) => (offer.review_on ? formatDay(offer.review_on, day) : 'sem data'),
        },
    active
      ? { key: 'next', label: 'Próxima ação', cell: (offer) => <NextAction offer={offer} /> }
      : {
          key: 'reason',
          label: 'Motivo',
          cell: (offer) => reasons.data?.find((note) => note.offer_id === offer.id)?.body ?? '',
        },
    {
      key: 'contribution',
      label: 'Contribuição, 14 dias (R$)',
      figures: true,
      cell: (offer) => (result.isPending ? null : <Amount cents={contribution(offer.id)} />),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {showFilters && (
      <div className="grid gap-4 sm:grid-cols-3 lg:max-w-3xl">
        <SelectField
          label="Etapa"
          value={stage}
          onChange={(value) => filter('etapa', value, ALL)}
          options={[all, ...options(stageLabel)]}
        />
        <SelectField
          label="Prioridade"
          value={priority}
          onChange={(value) => filter('prioridade', value, ALL)}
          options={[all, ...Object.entries(priorityLabel).map(([value, label]) => ({ value, label }))]}
        />
        <SelectField
          label="Situação"
          value={status}
          onChange={(value) => filter('situacao', value, 'ativa')}
          options={options(statusLabel)}
        />
      </div>
      )}
      {rows.length > 0 ? (
        <Table caption="Ofertas" columns={columns} rows={rows} rowKey={(offer) => offer.id} />
      ) : (
        <Empty>
          {active && stage === ALL && priority === ALL
            ? 'Nenhuma oferta por aqui ainda. Cadastre uma que já existe, ou escolha uma ideia em Oportunidades'
            : 'Nenhuma oferta com estes filtros'}
        </Empty>
      )}
    </div>
  );
}
