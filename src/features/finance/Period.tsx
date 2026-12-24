import { useSearchParams } from 'react-router';
import { TextField } from '@/components/ui/Field';
import { SelectField } from '@/components/ui/SelectField';
import { addDays, startOfMonth } from '@/lib/date';
import { useDay } from '@/lib/day';

const periods = { '7': '7 dias', '14': '14 dias', '30': '30 dias', mes: 'Mês atual', anterior: 'Mês anterior', intervalo: 'Escolher datas' };
type Period = keyof typeof periods;
const isDay = (text: string | null): text is string => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '');

/** Período do endereço. "7 dias" são os 7 dias até hoje. */
export function readPeriod(params: URLSearchParams, today: string, standard: Period) {
  const asked = params.get('periodo') ?? standard;
  const period: Period = asked in periods ? (asked as Period) : standard;
  const month = startOfMonth(today);
  if (period === 'mes') return { period, from: month, to: today };
  if (period === 'anterior') return { period, from: startOfMonth(addDays(month, -1)), to: addDays(month, -1) };
  if (period === 'intervalo') {
    const from = params.get('de');
    const to = params.get('ate');
    return { period, from: isDay(from) ? from : addDays(today, -29), to: isDay(to) ? to : today };
  }
  return { period, from: addDays(today, 1 - Number(period)), to: today };
}

export function PeriodPicker({ standard }: { standard: Period }) {
  const today = useDay();
  const [params, setParams] = useSearchParams();
  const { period, from, to } = readPeriod(params, today, standard);
  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) next.set(key, value);
    setParams(next, { replace: true });
  }
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <SelectField
        label="Período"
        value={period}
        onChange={(value) => change({ periodo: value, ...(value === 'intervalo' && { de: from, ate: to }) })}
        // Chaves numéricas mudam de ordem em objeto; aqui a ordem é escrita.
        options={(['7', '14', '30', 'mes', 'anterior', 'intervalo'] as const).map((value) => ({ value, label: periods[value] }))}
      />
      {period === 'intervalo' && (
        <>
          <TextField label="De" type="date" value={from} max={to} onChange={(event) => event.target.value && change({ de: event.target.value })} />
          <TextField label="Até" type="date" value={to} min={from} onChange={(event) => event.target.value && change({ ate: event.target.value })} />
        </>
      )}
    </div>
  );
}
