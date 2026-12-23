import type { ComponentProps } from 'react';
import { NavLink } from 'react-router';
import { Icon, type IconName } from './Icon';

const itemClass =
  'relative flex h-16 min-w-0 flex-auto flex-col items-center justify-center text-min font-regular transition-colors -outline-offset-2! hov:bg-paper-mark press:opacity-70 md:h-[74px] md:w-full md:flex-none';

type Props = ComponentProps<'button'> & { icon: IconName; label: string; active?: boolean };

/** Item da barra: ícone e nome. Ativo em tinta, o resto em lápis. */
export function SidebarItem({ icon, label, active, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      aria-current={active ? 'page' : undefined}
      className={`${itemClass} ${active ? 'text-ink' : 'text-pencil'}`}
    >
      <Icon name={icon} />
      {label}
    </button>
  );
}

/** Item da barra que leva a uma tela. */
export function SidebarLink({ icon, label, to }: { icon: IconName; label: string; to: string }) {
  return (
    <NavLink to={to} className={({ isActive }) => `${itemClass} ${isActive ? 'text-ink' : 'text-pencil'}`}>
      <Icon name={icon} />
      {label}
    </NavLink>
  );
}

/** Botão "anotar", com a moldura levemente torta. */
export function AnnotateButton(props: ComponentProps<'button'>) {
  return (
    <button type="button" {...props} className={`${itemClass} text-ink`}>
      <svg
        viewBox="0 0 66 62"
        className="pointer-events-none absolute h-[58px] w-[62px] md:h-[62px] md:w-[66px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M4.2 5.1 C21 3.2 44 4.4 61.6 3.4 C62.8 20 61.4 41 62.6 57.8 C43 59.4 22 57.6 3.6 58.9 C4.8 40 2.6 22 4.4 4" />
        <path d="M6 4 C25 5 43 3 62.4 4.8 C61.4 22 63 40 61.4 58.6 C41 57.8 23 59.6 4.8 57.6" />
      </svg>
      <Icon name="anotar" />
      anotar
    </button>
  );
}
