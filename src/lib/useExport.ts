import { download } from './download';
import { notify } from './notify';
import { useAction } from './queries';
import { exportAll } from './rpc-tasks';

/** Baixa a cópia completa. O banco marca a data, e o alerta de cópia atrasada some. */
export const useExport = (onDone?: () => void) =>
  useAction(
    () => exportAll(),
    'backup',
    (backup) => {
      download(`operacao-${backup.exported_at.slice(0, 10)}.json`, JSON.stringify(backup), 'application/json');
      notify('Cópia baixada. Guarde fora deste computador');
      onDone?.();
    },
  );
