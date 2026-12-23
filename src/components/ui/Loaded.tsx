import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Loading } from './Feedback';

type Props<T> = { query: UseQueryResult<T>; rows?: number; children: (data: T) => ReactNode };

/** Mostra linhas vazias enquanto lê e oferece nova tentativa se a leitura falhar. */
export function Loaded<T>({ query, rows, children }: Props<T>) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.isPending) return <Loading rows={rows} />;
  return (
    <div role="alert" className="flex flex-col items-start gap-4 bg-paper py-4">
      <p>Não foi possível carregar. Confira a conexão.</p>
      <Button onClick={() => void query.refetch()}>Tentar de novo</Button>
    </div>
  );
}
