import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ReconcileDialog } from '@/components/app/ReconcileDialog';
import { Button } from '@/components/ui/Button';
import { TextArea, TextField } from '@/components/ui/Field';
import { Loaded } from '@/components/ui/Loaded';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { addDays, formatShort, mondayOf } from '@/lib/date';
import { useDay } from '@/lib/day';
import { notify } from '@/lib/notify';
import type { WeekAnswers, WeekNumbers } from '@/lib/planning';
import { useAction } from '@/lib/queries';
import { weekNumbersQuery, weekReviewQuery } from '@/lib/queries-planning';
import { completeWeek } from '@/lib/rpc-planning';
import { useExport } from '@/lib/useExport';
import { clearDraft, readDraft, saveDraft } from './draft';
import { WeekStory } from './WeekStory';

export function WeekReviewPage() {
  const { segunda = '' } = useParams();
  const today = useDay();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(segunda) || mondayOf(segunda) !== segunda) return <Navigate to="/planejamento?ver=revisoes" replace />;
  const early = today < addDays(segunda, 4);
  return (
    <Sheet>
      <div>
        <Link to="/planejamento?ver=revisoes" className="inline-flex min-h-11 items-center text-pencil underline underline-offset-4">
          Revisões
        </Link>
        <PageTitle>
          Semana de {formatShort(segunda)} a {formatShort(addDays(segunda, 6))}
        </PageTitle>
      </div>
      {early ? <p>A revisão desta semana abre na sexta, {formatShort(addDays(segunda, 4))}.</p> : <Review key={segunda} monday={segunda} />}
    </Sheet>
  );
}

function Review({ monday }: { monday: string }) {
  const saved = useQuery(weekReviewQuery(monday));
  return (
    <Loaded query={saved} rows={6}>
      {(review) =>
        review?.completed_at ? (
          <>
            <p>Semana fechada. Estes números não mudam mais.</p>
            <WeekStory numbers={review.snapshot} />
            <Answers answers={review.answers} />
          </>
        ) : (
          <OpenWeek monday={monday} />
        )
      }
    </Loaded>
  );
}

function OpenWeek({ monday }: { monday: string }) {
  const numbers = useQuery(weekNumbersQuery(monday));
  return (
    <Loaded query={numbers} rows={6}>
      {(data) => (
        <>
          <WeekStory numbers={data} />
          <Questions monday={monday} numbers={data} />
        </>
      )}
    </Loaded>
  );
}

function Answers({ answers }: { answers: Partial<WeekAnswers> }) {
  const lines = [
    ['Principal erro', answers.erro],
    ['O que melhorar', answers.melhorar],
    ['O que parar', answers.parar],
    ['Prioridades', answers.prioridades?.join('; ')],
  ];
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Respostas</SectionTitle>
      <dl className="border-t">
        {lines.map(([label, text]) => (
          <div key={label} className="border-b py-2">
            <dt className="text-second text-pencil">{label}</dt>
            <dd className="max-w-[68ch] wrap-anywhere whitespace-pre-wrap">{text || 'Sem resposta'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Questions({ monday, numbers }: { monday: string; numbers: WeekNumbers }) {
  const [answers, setAnswers] = useState<WeekAnswers>(() => readDraft(monday));
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState(false);
  const [exported, setExported] = useState(false);
  const [missing, setMissing] = useState(false);
  const backup = useExport(() => setExported(true));
  const priorities = answers.prioridades.map((text) => text.trim()).filter(Boolean);
  const finish = useAction(
    () => completeWeek(monday, { ...answers, prioridades: priorities }),
    'close',
    () => {
      clearDraft(monday);
      notify('Semana fechada');
    },
  );

  function change(patch: Partial<WeekAnswers>) {
    const next = { ...answers, ...patch };
    setAnswers(next);
    saveDraft(monday, next);
  }

  return (
    <form
      className="flex max-w-2xl flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        setMissing(priorities.length === 0);
        if (priorities.length > 0) finish.run(undefined);
      }}
    >
      <SectionTitle>Quatro perguntas</SectionTitle>
      <TextArea label="Qual foi o principal erro" rows={2} value={answers.erro} onChange={(event) => change({ erro: event.target.value })} />
      <TextArea label="O que melhorar" rows={2} value={answers.melhorar} onChange={(event) => change({ melhorar: event.target.value })} />
      <TextArea label="O que parar de fazer" rows={2} value={answers.parar} onChange={(event) => change({ parar: event.target.value })} />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3">Até 3 prioridades para a próxima semana</legend>
        {answers.prioridades.map((text, index) => (
          <TextField
            key={index}
            label={`Prioridade ${index + 1}`}
            autoComplete="off"
            value={text}
            onChange={(event) => change({ prioridades: answers.prioridades.map((old, at) => (at === index ? event.target.value : old)) })}
            error={missing && index === 0 && priorities.length === 0 ? 'Escreva pelo menos uma prioridade.' : null}
          />
        ))}
      </fieldset>

      <SectionTitle>Antes de fechar</SectionTitle>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setChecking(true)}>1. Conferir o saldo do banco</Button>
        {checked && <span className="text-green">conferido</span>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button sending={backup.sending && 'Baixando'} onClick={() => backup.run(undefined)}>
          2. Exportar os dados
        </Button>
        {exported && <span className="text-green">baixado</span>}
      </div>
      <p className="text-second text-pencil">Suas respostas ficam guardadas neste aparelho até você fechar a semana. Depois de fechar, nada muda.</p>
      <p role="alert" className="text-red empty:hidden">
        {finish.error?.message ?? backup.error?.message}
      </p>
      <Button kind="main" type="submit" className="self-start" sending={finish.sending && 'Salvando'}>
        Fechar a semana
      </Button>
      {checking && <ReconcileDialog cash={numbers.cash} onDone={() => setChecked(true)} onClose={() => setChecking(false)} />}
    </form>
  );
}
