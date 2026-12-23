import type { ReactNode } from 'react';

export type Paper = 'plain' | 'ruled' | 'grid';

const papers: Record<Paper, string> = { plain: '', ruled: 'sheet-ruled', grid: 'sheet-grid' };

type Props = { paper?: Paper; children: ReactNode; className?: string };

/**
 * Folha da tela: lisa, pautada ou quadriculada. A pauta só pode aparecer nos vazios,
 * por isso tudo que tem texto dentro dela precisa de fundo bg-paper.
 */
export function Sheet({ paper = 'plain', children, className = '' }: Props) {
  const ruled = paper === 'ruled';
  return (
    <div
      data-paper={paper}
      className={`relative bg-paper px-4 py-6 ${ruled ? 'md:pr-8 md:pl-16' : 'md:px-8'} ${papers[paper]} ${className}`}
    >
      {ruled && (
        <span aria-hidden className="absolute inset-y-0 left-10 hidden w-px bg-margin md:block in-[.legivel]:hidden!" />
      )}
      <div className="flex max-w-[1120px] flex-col gap-8">{children}</div>
    </div>
  );
}

export function PageTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <header className="-ml-2 w-fit max-w-full bg-paper pr-4 pl-2">
      <h1 className="text-title">{children}</h1>
      {aside && <p className="text-second text-pencil">{aside}</p>}
    </header>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="-ml-2 w-fit max-w-full bg-paper pr-4 pl-2 text-section">{children}</h2>;
}
