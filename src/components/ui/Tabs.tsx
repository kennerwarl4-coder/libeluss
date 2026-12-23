import { Tabs as Radix } from 'radix-ui';
import { useEffect, useRef, type ReactNode } from 'react';

type Props<T extends string> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
  tabs: readonly { value: T; label: string; content: ReactNode }[];
};

export function Tabs<T extends string>({ label, value, onChange, tabs }: Props<T>) {
  const list = useRef<HTMLDivElement>(null);
  // No celular as abas rolam para o lado: a ativa fica sempre inteira na tela.
  useEffect(() => {
    const active = list.current?.querySelector<HTMLElement>('[data-state=active]');
    if (list.current && active) list.current.scrollLeft = active.offsetLeft - (list.current.clientWidth - active.offsetWidth) / 2;
  }, [value]);

  return (
    <Radix.Root value={value} onValueChange={(next) => onChange(next as T)}>
      <Radix.List ref={list} aria-label={label} className="relative flex gap-1 overflow-x-auto border-b bg-paper">
        {tabs.map((tab) => (
          <Radix.Trigger
            key={tab.value}
            value={tab.value}
            className="min-h-11 shrink-0 border-b-2 border-transparent px-3 text-pencil transition-colors -outline-offset-2! hov:bg-paper-mark press:opacity-70 data-[state=active]:border-ink data-[state=active]:text-ink"
          >
            {tab.label}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {tabs.map((tab) => (
        <Radix.Content key={tab.value} value={tab.value} className="bg-paper pt-4">
          {tab.content}
        </Radix.Content>
      ))}
    </Radix.Root>
  );
}
