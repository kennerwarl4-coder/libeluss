import { toast } from 'sonner';

/** Aviso de uma linha no rodapé. Passe undo quando existir volta. */
export function notify(text: string, undo?: () => void) {
  toast(text, undo ? { action: { label: 'Desfazer', onClick: undo } } : {});
}
