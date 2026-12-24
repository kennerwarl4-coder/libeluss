import { Dialog as Radix } from 'radix-ui';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';

type Props = {
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Texto do botão principal. Sem ele, o diálogo só tem "Fechar". */
  submit?: string;
  onSubmit?: () => void;
  sending?: boolean;
  /** Recusa do banco, já em português. */
  error?: string | null;
  /** Há texto digitado: fechar pergunta antes. */
  dirty?: boolean;
  /** Para formulários em linha, como Números do dia. */
  wide?: boolean;
};

/** Diálogo com formulário. Monte só enquanto estiver aberto. Ctrl + Enter salva. */
export function Dialog({ onClose, title, description, children, submit, onSubmit, sending, error, dirty, wide }: Props) {
  // O Radix só devolve o foco a um Trigger próprio; aqui o diálogo pode abrir de qualquer lugar.
  const opener = useRef<Element | null>(null);
  const [asking, setAsking] = useState(false);

  return (
    <Radix.Root open onOpenChange={() => (dirty ? setAsking(true) : onClose())}>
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
            className={`w-full rounded-sheet border bg-paper p-4 outline-none sm:p-6 ${wide ? 'max-w-4xl' : 'max-w-lg'}`}
          >
            <form
              noValidate
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!sending && event.currentTarget.checkValidity()) onSubmit?.();
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
                // Espera o campo atual registrar o que foi digitado.
                const form = event.currentTarget;
                setTimeout(() => form.requestSubmit());
              }}
            >
              <div>
                <Radix.Title className="text-section">{title}</Radix.Title>
                {description && (
                  <Radix.Description className="text-second text-pencil">{description}</Radix.Description>
                )}
              </div>
              {children}
              <p role="alert" className="text-red empty:hidden">
                {error}
              </p>
              {asking ? (
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <p className="mr-auto">Descartar o que você escreveu?</p>
                  <Button autoFocus onClick={() => setAsking(false)}>
                    Continuar
                  </Button>
                  <Button kind="danger" onClick={onClose}>
                    Descartar
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  <Radix.Close asChild>
                    <Button kind="quiet">{submit ? 'Cancelar' : 'Fechar'}</Button>
                  </Radix.Close>
                  {submit && (
                    <Button kind="main" type="submit" sending={sending && 'Salvando'}>
                      {submit}
                    </Button>
                  )}
                </div>
              )}
            </form>
          </Radix.Content>
        </Radix.Overlay>
      </Radix.Portal>
    </Radix.Root>
  );
}
