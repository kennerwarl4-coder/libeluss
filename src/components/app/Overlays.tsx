import { useQuery } from '@tanstack/react-query';
import { Link, useMatch } from 'react-router';
import { Dialog } from '@/components/ui/Dialog';
import { reached } from '@/lib/domain';
import { offersQuery } from '@/lib/queries';
import { actions, places, type Overlay } from './actions';
import { DailyNumbers } from './DailyNumbers';
import { QuickActions } from './QuickActions';
import { Search } from './Search';
import { TaskDialog } from './TaskDialog';
import { TransactionDialog } from './TransactionDialog';

type Props = { open: Overlay; onOpen: (next: Overlay) => void; onClose: () => void };

/** Tudo que abre por cima de qualquer tela. Dentro de uma oferta, já vem ligado a ela. */
export function Overlays({ open, onOpen, onClose }: Props) {
  const { data: offers, isPending } = useQuery(offersQuery);
  const code = useMatch('/ofertas/:code')?.params.code;
  const here = offers?.find((offer) => offer.lt_code === code || offer.op_code === code);
  // Os formulários leem a oferta ao abrir; espere saber qual é.
  if (code && isPending) return null;
  switch (open) {
    case 'numbers':
      return <DailyNumbers onClose={onClose} {...(here && reached(here.stage, 'validacao') && { offerId: here.id })} />;
    case 'task':
      return <TaskDialog onClose={onClose} offerId={here?.id} />;
    case 'money':
      return <TransactionDialog onClose={onClose} {...(here?.lt_code && { offerId: here.id })} />;
    case 'idea':
    case 'note':
      return <QuickActions key={open} start={open} onOpen={onOpen} onClose={onClose} />;
    case 'search':
      return <Search onOpen={onOpen} onClose={onClose} />;
    case 'help':
      return <Help onClose={onClose} />;
  }
}

const others = [
  { key: 'Ctrl + K', label: 'Buscar e executar qualquer ação' },
  { key: 'Ctrl + Enter', label: 'Salvar o formulário aberto' },
  { key: 'Esc', label: 'Fechar' },
  { key: '?', label: 'Esta lista' },
];

function Help({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Atalhos" description="As letras não funcionam enquanto você digita em um campo." onClose={onClose}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 border-t">
        {[...others.slice(0, 1), ...actions, ...places, ...others.slice(1)].map((item) => (
          <div key={item.label} className="col-span-2 grid grid-cols-subgrid border-b py-1.5">
            <dt>{item.key.length === 1 ? item.key.toUpperCase() : item.key}</dt>
            <dd>{item.label}</dd>
          </div>
        ))}
      </dl>
      <Link to="/manual" onClick={onClose} className="flex min-h-11 items-center self-start underline underline-offset-4">
        Abrir o manual
      </Link>
    </Dialog>
  );
}
