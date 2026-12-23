import { DropdownMenu } from 'radix-ui';
import { Button } from './Button';

export type MenuItem = { label: string; onSelect: () => void; danger?: boolean };

/** Ações menos usadas, atrás de um botão. */
export function Menu({ label, items }: { label: string; items: MenuItem[] }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <Button kind="quiet">{label}</Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={16}
          className="z-30 min-w-48 rounded-sheet border border-ink bg-paper"
        >
          {items.map((item) => (
            <DropdownMenu.Item
              key={item.label}
              onSelect={item.onSelect}
              className={`flex min-h-11 cursor-pointer items-center border-b px-4 outline-none last:border-b-0 data-highlighted:bg-paper-mark data-highlighted:underline ${item.danger ? 'text-red' : ''}`}
            >
              {item.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
