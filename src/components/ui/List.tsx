import type { ReactNode } from 'react';

const tones = { plain: 'bg-paper', mark: 'bg-paper-mark', note: 'bg-note' };

type RowProps = {
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
  /** mark pede atenção; note é só para o alerta principal. */
  tone?: keyof typeof tones;
  /** Furos de fichário na lateral. */
  holes?: boolean;
};

export function List({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="border-t bg-paper">
      {children}
    </ul>
  );
}

export function Row({ title, detail, action, tone = 'plain', holes }: RowProps) {
  const layout = 'flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-3 py-2';
  return (
    <li className={`${layout} ${tones[tone]} ${holes ? 'binder pl-10!' : ''}`}>
      <div className="min-w-0 flex-1 basis-48">
        <div className="wrap-anywhere">{title}</div>
        {detail && <div className={`text-second ${tone === 'note' ? 'text-ink' : 'text-pencil'}`}>{detail}</div>}
      </div>
      {action && <div className="flex shrink-0 gap-2">{action}</div>}
    </li>
  );
}

const tagColors = { pencil: 'text-pencil', red: 'text-red', green: 'text-green', amber: 'text-amber' };

export function Tag({ children, tone = 'pencil' }: { children: ReactNode; tone?: keyof typeof tagColors }) {
  return (
    <span className={`inline-block rounded-sheet border bg-paper px-2 text-min font-regular ${tagColors[tone]}`}>
      {children}
    </span>
  );
}

/** Texto concluído, riscado à caneta. O leitor de tela ouve "concluída". */
export function Struck({ children }: { children: ReactNode }) {
  return (
    <>
      <s className="pen-strike text-pencil no-underline">{children}</s>
      <span className="sr-only"> concluída</span>
    </>
  );
}
