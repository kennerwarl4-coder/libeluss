import type { ComponentProps, MouseEvent } from 'react';

export type ButtonKind = 'main' | 'secondary' | 'quiet' | 'danger';

const kinds: Record<ButtonKind, string> = {
  main: 'border-ink bg-ink text-paper hov:bg-paper-mark hov:text-ink',
  secondary: 'border-ink bg-paper text-ink hov:bg-paper-mark',
  quiet: 'border-line bg-paper text-pencil hov:bg-paper-mark',
  danger: 'border-red bg-paper text-red hov:bg-paper-mark',
};

type Props = ComponentProps<'button'> & {
  kind?: ButtonKind;
  /** Texto exibido durante o envio. Enquanto existir, o botão não aceita outro clique. */
  sending?: string | false;
};

export function Button({ kind = 'secondary', sending, className = '', children, onClick, ...rest }: Props) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (sending) event.preventDefault();
    else onClick?.(event);
  }
  return (
    <button
      type="button"
      {...rest}
      onClick={handleClick}
      aria-disabled={sending ? true : undefined}
      aria-busy={sending ? true : undefined}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-sheet border px-4 transition-[color,background-color,opacity] press:opacity-70 disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-progress aria-busy:opacity-70 ${kinds[kind]} ${className}`}
    >
      {sending || children}
    </button>
  );
}
