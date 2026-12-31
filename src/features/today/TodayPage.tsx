import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { DailyNumbers } from '@/components/app/DailyNumbers';
import { Icon } from '@/components/app/Icon';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { formatLong, hourNow, weekdayOf } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { stageLabel } from '@/lib/domain';
import { needsIdeas, nextSteps } from '@/lib/next-step';
import { offersQuery, todayQuery } from '@/lib/queries';
import type { Today } from '@/lib/today';
import { Alerts } from './Alerts';
import { Chores } from './Chores';
import { Closing } from './Closing';
import { WeekReminder } from './WeekReminder';
import { Deliveries } from './Deliveries';
import { Now } from './Now';
import { readSkips, saveSkips } from './skips';
import { YesterdayNumbers } from './YesterdayNumbers';

export function TodayPage() {
  const { data } = useQuery(todayQuery);
  return data ? <Day today={data} /> : null;
}

function Day({ today }: { today: Today }) {
  const [numbers, setNumbers] = useState(false);
  const [skips, setSkips] = useState(() => readSkips(today.day));
  // As ideias só são lidas quando nada mais urgente aparece; no dia comum, Hoje segue com uma chamada.
  const urgent = nextSteps(today).filter((item) => !skips.includes(item.id));
  const wantsIdeas = needsIdeas(today) && urgent.length === 0;
  const offers = useQuery({ ...offersQuery, enabled: wantsIdeas });
  const step = urgent[0] ?? (wantsIdeas && offers.data ? nextSteps(today, offers.data).find((item) => !skips.includes(item.id)) : undefined);
  function skip(ids: string[]) {
    setSkips(ids);
    saveSkips(today.day, ids);
  }
  const hidden = step?.hides ?? [];
  const alerts = today.alerts.filter((item) => !hidden.includes(item.kind) && !hidden.includes(item.title));
  const waiting = today.yesterday.some((row) => !row.saved);
  const late = hourNow() >= today.closing_hour;
  const closing = <Closing key={today.day} today={today} startOpen={late && !today.closed} />;
  return (
    <Sheet paper="ruled" className="min-h-screen">
      <div className="flex items-start justify-between gap-4">
        <PageTitle aside={`${today.week_valid} de ${today.day_goal} dias válidos nesta semana`}>{formatLong(today.day)}</PageTitle>
        <div className="flex shrink-0 items-center gap-2 bg-paper pl-2">
          <Link to="/manual" className="flex min-h-11 items-center px-2 text-pencil underline underline-offset-4">
            Manual
          </Link>
          <Link to="/ajustes" aria-label="Ajustes" className="flex size-11 items-center justify-center text-pencil md:hidden">
            <Icon name="ajustes" />
          </Link>
        </div>
      </div>
      {weekdayOf(today.day) === 'Domingo' && <WeekReminder day={today.day} />}
      <Now
        today={today}
        step={step}
        waiting={wantsIdeas && offers.isPending}
        skipped={skips.length}
        onNumbers={() => setNumbers(true)}
        onSkip={(id) => skip([...skips, id])}
        onReset={() => skip([])}
      />
      {late && closing}
      <Situation today={today} />
      <Alerts today={{ ...today, alerts, alerts_total: today.alerts_total - (today.alerts.length - alerts.length) }} onNumbers={() => setNumbers(true)} />
      {today.yesterday.length > 0 && !(waiting && step?.id === 'numeros') && <YesterdayNumbers rows={today.yesterday} onOpen={() => setNumbers(true)} />}
      <Deliveries today={today} />
      <Chores today={today} />
      <OffersStrip today={today} />
      {!late && closing}
      {numbers && <DailyNumbers onClose={() => setNumbers(false)} />}
    </Sheet>
  );
}

function OffersStrip({ today }: { today: Today }) {
  if (today.sidebar.length === 0) return null;
  return (
    <nav aria-label="Ofertas em andamento" className="flex flex-col gap-3">
      <SectionTitle>Ofertas em andamento</SectionTitle>
      <ul className="border-t bg-paper">
        {today.sidebar.map((offer) => (
          <li key={offer.id} className="border-b">
            <Link to={`/ofertas/${offer.code}`} className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 px-3 py-1 hov:bg-paper-mark">
              <span className="underline decoration-line underline-offset-6">
                {offer.code} {offer.name}
              </span>
              <span className="text-second text-pencil">{stageLabel[offer.stage]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Situation({ today }: { today: Today }) {
  const { available } = today.cash;
  const week = today.contribution_7d;
  const stats = [
    { label: 'caixa disponível', text: formatMoney(available), red: available < 0, to: '/financas' },
    { label: 'contribuição em 7 dias', text: week === null ? 'sem dados' : formatMoney(week), red: (week ?? 0) < 0, to: '/financas?ver=resultado&periodo=7' },
    { label: 'ofertas validadas', text: `${today.validated} de 3`, red: false, to: '/ofertas?ver=esteira' },
  ];
  return (
    <dl className="-ml-2 flex w-fit max-w-full flex-wrap gap-x-12 gap-y-2 bg-paper pr-4 pl-2">
      {stats.map(({ label, text, red, to }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-second text-pencil">{label}</dt>
          <dd className="text-stat font-regular">
            <Link to={to} aria-label={`${label}: ${text}`} className={`flex min-h-11 items-center underline decoration-line decoration-1 underline-offset-6 hov:bg-paper-mark ${red ? 'text-red' : ''}`}>
              {text}
            </Link>
          </dd>
        </div>
      ))}
    </dl>
  );
}
