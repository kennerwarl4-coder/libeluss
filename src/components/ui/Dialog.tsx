import { Dialog as Radix } from 'radix-ui';
import { useRef, type ReactNode } from 'react';
import { Button } from './Button';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Botão principal do diálogo. "Cancelar" já vem pronto. */
  action: ReactNode;
};

export function Dialog({ open, onOpenChange, title, description, children, action }: Props) {
  // O Radix só devolve o foco a um Trigger próprio; aqui o diálogo pode abrir de qualquer lugar.
  const opener = useRef<Element | null>(null);
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 grid items-end justify-items-center overflow-y-auto bg-ink/18 sm:items-center sm:p-6">
          <Radix.Content
            {...(description ? {} : { 'aria-describedby': undefined })}
            onOpenAutoFocus={() => {
              opener.current = document.activeElement;
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (opener.current instanceof HTMLElement) opener.current.focus();
            }}
            className="flex w-full max-w-lg flex-col gap-4 rounded-sheet border bg-paper p-6 outline-none"
          >
            <div>
              <Radix.Title className="text-section">{title}</Radix.Title>
              {description && <Radix.Description className="text-second text-pencil">{description}</Radix.Description>}
            </div>
            {children}
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Radix.Close asChild>
                <Button kind="quiet">Cancelar</Button>
              </Radix.Close>
              {action}
            </div>
          </Radix.Content>
        </Radix.Overlay>
      </Radix.Portal>
    </Radix.Root>
  );
}
