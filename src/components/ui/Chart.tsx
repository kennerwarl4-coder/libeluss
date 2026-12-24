import { useEffect, useRef, useState, type ReactNode } from 'react';
import { addDays, daysBetween, formatShort } from '@/lib/date';
import { formatMoney } from '@/lib/money';

export type Point = { day: string; value: number };
export type Mark = { day: string; text: string };

type Props = {
  title: string;
  kind: 'bars' | 'line' | 'dots';
  points: readonly Point[];
  from: string;
  to: string;
  /** Linha tracejada com o rótulo ao lado. */
  limit?: { value: number; label: string };
  marks?: readonly Mark[];
};

const HEIGHT = 200;
const TOP = 24;
const BOTTOM = 26;
const SIDE = 8;

function useWidth() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry?.contentRect.width ?? 0)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return [box, width] as const;
}

/** Gráfico de caderno. Dia sem registro é um vazio, nunca zero. Os mesmos dados vão em tabela para o leitor de tela. */
export function Chart({ title, kind, points, from, to, limit, marks = [] }: Props) {
  const [box, width] = useWidth();
  const days = daysBetween(from, to) + 1;
  const values = [...points.map((point) => point.value), ...(limit ? [limit.value] : [])];
  // Caixa quase parado não precisa começar em zero; barras e CPA precisam.
  const low = kind === 'line' ? Math.min(...values) : Math.min(0, ...values);
  const high = kind === 'line' ? Math.max(...values) : Math.max(0, ...values);
  const span = high - low || 1;
  const step = (width - 2 * SIDE) / days;
  const x = (day: string) => SIDE + (daysBetween(from, day) + 0.5) * step;
  const y = (value: number) => TOP + ((high - value) / span) * (HEIGHT - TOP - BOTTOM);
  const base = y(Math.max(low, 0));
  const color = (value: number) => (value < 0 ? 'fill-red' : 'fill-ink');

  let drawing: ReactNode;
  if (kind === 'bars') {
    const bar = Math.max(Math.min(step * 0.7, 28), 2);
    drawing = points.map(({ day, value }) => (
      <rect
        key={day}
        x={x(day) - bar / 2}
        y={Math.min(y(value), base)}
        width={bar}
        height={Math.max(Math.abs(y(value) - base), 1)}
        className={color(value)}
      />
    ));
  } else if (kind === 'dots') {
    drawing = points.map(({ day, value }) => (
      <circle key={day} cx={x(day)} cy={y(value)} r="4" className={limit && value > limit.value ? 'fill-red' : 'fill-ink'} />
    ));
  } else {
    // A linha se interrompe quando falta um dia.
    const path = points.map(({ day, value }, index) => {
      const previous = points[index - 1];
      const joined = previous && addDays(previous.day, 1) === day;
      return `${joined ? 'L' : 'M'}${x(day)} ${y(value)}`;
    });
    drawing = <path d={path.join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />;
  }

  return (
    <figure className="relative bg-paper p-2">
      <figcaption>{title}</figcaption>
      <div ref={box} aria-hidden className="h-[200px] w-full text-ink">
        {width > 0 && points.length > 0 && (
          <svg width={width} height={HEIGHT} className="block text-min">
            <line x1={SIDE} x2={width - SIDE} y1={base} y2={base} className="stroke-line" />
            {limit && (
              <>
                <line x1={SIDE} x2={width - SIDE} y1={y(limit.value)} y2={y(limit.value)} stroke="currentColor" strokeDasharray="6 5" />
                <text x={width - SIDE} y={y(limit.value) - 6} textAnchor="end" className="fill-ink">
                  {limit.label} {formatMoney(limit.value)}
                </text>
              </>
            )}
            {marks.map((mark) => (
              <line key={mark.day + mark.text} x1={x(mark.day)} x2={x(mark.day)} y1={TOP} y2={HEIGHT - BOTTOM} strokeDasharray="2 4" className="stroke-pencil">
                <title>{mark.text}</title>
              </line>
            ))}
            {drawing}
            <text x={SIDE} y={14} className="fill-pencil">
              {limit ? '' : kind === 'line' && low !== high ? `${formatMoney(low)} a ${formatMoney(high)}` : formatMoney(high)}
            </text>
            <text x={SIDE} y={HEIGHT - 6} className="fill-pencil">
              {formatShort(from)}
            </text>
            <text x={width - SIDE} y={HEIGHT - 6} textAnchor="end" className="fill-pencil">
              {formatShort(to)}
            </text>
          </svg>
        )}
      </div>
      {marks.length > 0 && (
        <p className="text-min text-pencil">
          Linha pontilhada: mudança na oferta ({marks.map((mark) => formatShort(mark.day)).join(', ')})
        </p>
      )}
      {/* A tabela ignora a altura de sr-only e esticaria a página; a caixa em volta corta. */}
      <div className="sr-only">
      <table>
        <caption>{title}</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.day}>
              <th scope="row">{formatShort(point.day)}</th>
              <td>{formatMoney(point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}
