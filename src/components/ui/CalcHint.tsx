import { Popover } from 'radix-ui';
import { useState, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  /** Nome do número, para o leitor de tela. */
  name: string;
  formula: string;
  period: string;
  source: string;
};

/** Explica de onde vem um número. Abre ao passar o mouse, tocar ou usar o teclado. */
export function CalcHint({ children, name, formula, period, source }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
          onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
          onBlur={() => setOpen(false)}
          className="inline-flex min-h-11 items-center rounded-sheet bg-paper text-left underline decoration-line decoration-1 underline-offset-6 transition-colors hov:bg-paper-mark press:opacity-70"
        >
          {children}
          <span className="sr-only">. Como é calculado: {name}</span>
        </button>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={16}
          aria-label={`Como é calculado: ${name}`}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          className="z-50 max-w-xs rounded-sheet border border-ink bg-paper p-4 text-second"
        >
          <p role="status">{formula}</p>
          <p className="mt-2 text-pencil">Período: {period}</p>
          <p className="text-pencil">Origem: {source}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
