import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { DailyNumbers } from '@/components/app/DailyNumbers';
import { Icon } from '@/components/app/Icon';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { formatLong, hourNow, weekdayOf } from '@/lib/date';
import { formatMoney } from '@/lib/money';
import { todayQuery } from '@/lib/queries';
import type { Today } from '@/lib/today';
import { Alerts } from './Alerts';
import { Chores } from './Chores';
import { Closing } from './Closing';
import { WeekReminder } from './WeekReminder';
import { Deliveries } from './Deliveries';
import { YesterdayNumbers } from './YesterdayNumbers';

export function TodayPage() {
  const { data } = useQuery(todayQuery);
  return data ? <Day today={data} /> : null;
}

function Day({ today }: { today: Today }) {
  const [numbers, setNumbers] = useState(false);
  const late = hourNow() >= today.closing_hour;
  const closing = <Closing key={today.day} today={today} startOpen={late && !today.closed} />;
  return (
    <Sheet paper="ruled" className="min-h-screen">
      <div className="flex items-start justify-between gap-4">
        <PageTitle aside={`${today.week_valid} de ${today.day_goal} dias válidos nesta semana`}>{formatLong(today.day)}</PageTitle>
        <Link to="/ajustes" aria-label="Ajustes" className="flex size-11 shrink-0 items-center justify-center bg-paper text-pencil md:hidden">
          <Icon name="ajustes" />
        </Link>
      </div>
      {weekdayOf(today.day) === 'Domingo' && <WeekReminder day={today.day} />}
      {late && closing}
      <OffersStrip today={today} />
      <Situation today={today} />
      <Alerts today={today} onNumbers={() => setNumbers(true)} />
      {today.yesterday.length > 0 && <YesterdayNumbers rows={today.yesterday} onOpen={() => setNumbers(true)} />}
      <Deliveries today={today} />
      <Chores today={today} />
      {!late && closing}
      {numbers && <DailyNumbers onClose={() => setNumbers(false)} />}
    </Sheet>
  );
}

function OffersStrip({ today }: { today: Today }) {
  if (today.sidebar.length === 0) return null;
  return (
    <nav aria-label="Ofertas em andamento" className="-ml-2 flex w-fit max-w-full gap-x-6 overflow-x-auto bg-paper pr-4 pl-2">
      {today.sidebar.map((offer) => (
        <Link key={offer.id} to={`/ofertas/${offer.code}`} className="flex min-h-11 shrink-0 items-center underline decoration-line underline-offset-6 hov:bg-paper-mark">
          {offer.code} {offer.name}
        </Link>
      ))}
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
