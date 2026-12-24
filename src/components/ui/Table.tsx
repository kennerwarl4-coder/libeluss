import type { ReactNode } from 'react';
import { formatAmount } from '@/lib/money';

export type Column<T> = {
  key: string;
  label: string;
  cell: (row: T) => ReactNode;
  /** Coluna de valores: alinhada à direita, com algarismos de mesma largura. */
  figures?: boolean;
};

type Props<T> = {
  caption: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
};

/** Tabela de verdade no computador; no celular, cada linha vira uma lista de rótulo e valor. */
export function Table<T>({ caption, columns, rows, rowKey }: Props<T>) {
  const align = (column: Column<T>) => (column.figures ? 'text-right' : 'text-left');
  return (
    <table className="block w-full bg-paper md:table md:border-t">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only md:not-sr-only md:table-header-group">
        <tr className="md:border-b">
          {columns.map((column) => (
            <th key={column.key} scope="col" className={`h-10 px-3 text-second font-light text-pencil ${align(column)}`}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block border-t md:table-row-group md:border-t-0">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            className="block border-b py-2 transition-colors hov:bg-paper-mark md:table-row md:py-0"
          >
            {columns.map((column) => {
              const content = column.cell(row);
              const empty = content === '' || content === null;
              return (
              <td
                key={column.key}
                className={`${empty ? 'hidden' : 'flex'} items-baseline justify-between gap-4 px-3 py-1 md:table-cell md:h-10 md:py-2 md:align-baseline ${align(column)}`}
              >
                <span aria-hidden className="text-second text-pencil md:hidden">
                  {column.label}
                </span>
                {content}
              </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Valor em coluna. Sem registro escreve "sem dados", nunca zero. */
export function Amount({ cents }: { cents: number | null }) {
  if (cents === null) return <span className="text-second text-pencil">sem dados</span>;
  return <span className={`figures ${cents < 0 ? 'text-red' : ''}`}>{formatAmount(cents)}</span>;
}
