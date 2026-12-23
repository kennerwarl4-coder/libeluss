import type { ReactNode } from 'react';

type RatioProps = { label: string; value: number; max: number; text: string };

/** Barra de proporção. Passou de 100%, fica vermelha e o texto avisa. */
export function Ratio({ label, value, max, text }: RatioProps) {
  const share = max > 0 ? value / max : 0;
  const over = share > 1;
  const shown = over ? `${text}, acima do limite` : text;
  return (
    <div className="bg-paper">
      <div className="flex flex-wrap justify-between gap-x-4 text-second">
        <span className="text-pencil">{label}</span>
        <span className={over ? 'text-red' : ''}>{shown}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(value, max)}
        aria-valuetext={shown}
        className="mt-1 h-2 border border-line"
      >
        <div className={`h-full ${over ? 'bg-red' : 'bg-ink'}`} style={{ width: `${Math.min(share, 1) * 100}%` }} />
      </div>
    </div>
  );
}

/** Linhas de papel vazias, na altura do conteúdo que vai chegar. */
export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" className="border-t bg-paper">
      <span className="sr-only">Carregando</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-16 border-b" />
      ))}
    </div>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 bg-paper py-4">
      <p className="max-w-[68ch] text-pencil">{children}</p>
      {action}
    </div>
  );
}
