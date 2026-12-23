import { Toaster } from 'sonner';

export function Toasts() {
  return (
    <Toaster
      position="bottom-center"
      mobileOffset={{ bottom: 76 }}
      duration={6000}
      containerAriaLabel="Avisos"
      style={{ fontFamily: 'var(--hand)' }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-full items-center justify-between gap-4 rounded-sheet border border-ink bg-paper py-1 pr-1 pl-4 min-h-13',
          title: 'text-body font-light! text-ink',
          actionButton:
            'min-h-11 rounded-sheet px-3 text-body text-ink underline underline-offset-4 hov:bg-paper-mark press:opacity-70',
        },
      }}
    />
  );
}
