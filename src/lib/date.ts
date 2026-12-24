// Datas do banco são texto AAAA-MM-DD. A conta é feita em UTC para o fuso nunca mudar o dia.

const DAY = 86_400_000;
const toUtc = (day: string) => {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date);
};

export const addDays = (day: string, amount: number) => new Date(toUtc(day) + amount * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY);

/** Dia de um instante no fuso da operação. */
export const dayOf = (instant: string, timezone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date(instant));

const months = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

/** hoje, ontem, amanhã, há 3 dias, em 3 dias; depois de 7 dias, 23 dez. 2026. */
export function formatDay(day: string, today: string): string {
  const distance = daysBetween(today, day);
  if (distance === 0) return 'hoje';
  if (distance === -1) return 'ontem';
  if (distance === 1) return 'amanhã';
  if (distance < 0 && distance >= -7) return `há ${-distance} dias`;
  if (distance > 0 && distance <= 7) return `em ${distance} dias`;
  const [year, month, date] = day.split('-').map(Number);
  return `${date} ${months[(month ?? 1) - 1]} ${year}`;
}

/** 23/12, para gráficos e listas curtas. */
export const formatShort = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
export const startOfMonth = (day: string) => `${day.slice(0, 8)}01`;

export const countDays = (amount: number) => (amount === 1 ? '1 dia' : `${amount} dias`);

const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const longMonths = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const weekdayOf = (day: string) => weekdays[new Date(toUtc(day)).getUTCDay()] ?? '';
/** Quarta, 23 de dezembro */
export const formatLong = (day: string) =>
  `${weekdayOf(day)}, ${Number(day.slice(8, 10))} de ${longMonths[Number(day.slice(5, 7)) - 1]}`;
/** Segunda-feira da semana do dia. */
export const mondayOf = (day: string) => addDays(day, -((new Date(toUtc(day)).getUTCDay() + 6) % 7));
/** Hora cheia agora, no fuso da operação. Serve só para a ordem da tela, nunca para decidir o dia. */
export const hourNow = (timezone = 'America/Bahia') =>
  Number(new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', hour12: false }).format(new Date()));
