import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { useDay, useDaysSince } from '@/lib/day';
import { countDays, formatDay } from '@/lib/date';
import { codeOf, nextStage, stageLabel, type OfferRow, type Stage } from '@/lib/domain';
import { gateQuery, workspaceQuery } from '@/lib/queries';
import { GateDialog } from './GateDialog';

const columns: { stage: Stage; empty: string }[] = [
  { stage: 'estruturacao', empty: 'Entra com código LT e preço estimado' },
  { stage: 'producao', empty: 'Entra com promessa, mecanismo, entregável, plano com preço, garantia e CPA máximo' },
  { stage: 'pronta', empty: 'Entra com o checklist essencial completo' },
  { stage: 'validacao', empty: 'Entra quando um teste é aberto, com orçamento e regra' },
  { stage: 'otimizacao', empty: 'Entra pelo veredito de otimizar' },
  { stage: 'validada', empty: 'Entra pelo veredito de validar' },
];

export function PipelineView({ offers }: { offers: OfferRow[] }) {
  const [params, setParams] = useSearchParams();
  const [moving, setMoving] = useState<{ offer: OfferRow; to: Stage } | null>(null);
  const { data: workspace } = useQuery(workspaceQuery);
  const active = offers.filter((offer) => offer.status === 'ativa');
  const count = (...stages: Stage[]) => active.filter((offer) => stages.includes(offer.stage)).length;
  const chosen = columns.find((column) => column.stage === params.get('etapa'))?.stage ?? 'estruturacao';

  const groups = [
    { span: 'md:col-span-2', used: count('estruturacao', 'producao'), limit: workspace?.wip_build },
    { span: 'md:col-span-1', used: count('pronta'), limit: workspace?.wip_ready },
    { span: 'md:col-span-2', used: count('validacao', 'otimizacao'), limit: workspace?.wip_prove },
  ];
  const groupOf = (stage: Stage) => (stage === 'pronta' ? 1 : stage === 'validacao' || stage === 'otimizacao' ? 2 : 0);
  const limitText = (group: (typeof groups)[number] | undefined) =>
    group?.limit === undefined ? '' : `${group.used} de ${group.limit}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="md:hidden">
        <SelectField
          label="Etapa"
          value={chosen}
          onChange={(value) => setParams({ ver: 'esteira', etapa: value }, { replace: true })}
          options={columns.map(({ stage }) => ({ value: stage, label: `${stageLabel[stage]} (${count(stage)})` }))}
          hint={chosen === 'validada' ? undefined : `Limite do grupo: ${limitText(groups[groupOf(chosen)])}`}
        />
      </div>
      {/* relative: prende aqui dentro os textos só para leitor de tela, que são absolutos. */}
      <div className="relative md:overflow-x-auto">
        <div className="md:min-w-[900px]">
          <div aria-hidden className="hidden text-second text-pencil md:grid md:grid-cols-6 md:gap-x-4">
            {groups.map((group, index) => (
              <p key={index} className={`${group.span} border-b pb-1`}>
                {limitText(group)}
              </p>
            ))}
          </div>
          <div className="md:grid md:grid-cols-6 md:gap-x-4">
            {columns.map(({ stage, empty }) => {
              const cards = active.filter((offer) => offer.stage === stage);
              return (
                <section key={stage} className={stage === chosen ? '' : 'hidden md:block'}>
                  <h2 className="py-3">
                    {stageLabel[stage]}
                    {stage !== 'validada' && (
                      <span className="sr-only">, limite do grupo: {limitText(groups[groupOf(stage)])}</span>
                    )}
                  </h2>
                  {cards.length === 0 && <p className="text-second text-pencil">{empty}</p>}
                  <ul className="flex flex-col gap-3">
                    {cards.map((offer) => (
                      <Card key={offer.id} offer={offer} onAdvance={(to) => setMoving({ offer, to })} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </div>
      {moving && <GateDialog offer={moving.offer} to={moving.to} onClose={() => setMoving(null)} />}
    </div>
  );
}

function Card({ offer, onAdvance }: { offer: OfferRow; onAdvance: (to: Stage) => void }) {
  const day = useDay();
  const daysSince = useDaysSince();
  const to = nextStage(offer.stage);
  // Só Estruturação e Produção têm portão, e o limite é de 1 oferta nas duas.
  const gate = useQuery({ ...gateQuery(offer.id, to ?? 'pronta'), enabled: to !== null });
  const missing = gate.data?.filter((item) => !item.ok) ?? [];
  const late = offer.next_action_due !== null && offer.next_action_due < day;

  return (
    <li className="flex flex-col gap-1 rounded-sheet border p-3">
      <Link to={`/ofertas/${codeOf(offer)}`} className="wrap-anywhere underline decoration-line underline-offset-4">
        {codeOf(offer)} {offer.name}
      </Link>
      <p className="text-second text-pencil">{countDays(daysSince(offer.stage_since))} na etapa</p>
      <p className="text-second">
        {offer.next_action ?? 'Sem próxima ação'}
        {offer.next_action_due && (
          <span className={late ? 'text-red' : 'text-pencil'}>
            , {late && 'vencida '}
            {formatDay(offer.next_action_due, day)}
          </span>
        )}
      </p>
      {offer.blocker && <p className="text-second text-red">Bloqueada: {offer.blocker}</p>}
      {to && gate.data && (
        <p className="text-second text-pencil">
          {missing.length === 0
            ? 'Pronta para avançar'
            : `Falta: ${missing[0]?.item}${missing.length > 1 ? ` e mais ${missing.length - 1}` : ''}`}
        </p>
      )}
      {to && (
        <Button className="mt-1" onClick={() => onAdvance(to)}>
          Avançar
        </Button>
      )}
    </li>
  );
}
