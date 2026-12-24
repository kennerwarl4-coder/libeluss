import { useQuery } from '@tanstack/react-query';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { controlClass } from '@/components/ui/control';
import { Dialog } from '@/components/ui/Dialog';
import { codeOf } from '@/lib/domain';
import { offersQuery, todayQuery } from '@/lib/queries';
import { searchQuery } from '@/lib/queries-tasks';
import type { Found } from '@/lib/rpc-tasks';
import { actions, places, type Overlay } from './actions';

type Item = { id: string; group: string; text: string; hint: string; to?: string; open?: Overlay };
const groups = { oferta: 'Ofertas', tarefa: 'Tarefas', nota: 'Diário', movimentacao: 'Movimentações' };
const WAIT = 150;

/** Ctrl + K. Vazio, mostra ofertas em andamento e ações; com 2 letras, procura em tudo. */
export function Search({ onOpen, onClose }: { onOpen: (next: Overlay) => void; onClose: () => void }) {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [asked, setAsked] = useState('');
  const [at, setAt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { data: today } = useQuery(todayQuery);
  const { data: offers = [] } = useQuery(offersQuery);
  const typed = text.trim();
  const found = useQuery(searchQuery(asked));

  const wanted = typed.toLowerCase();
  const commands: Item[] = [
    ...actions.map((item) => ({ id: item.id, group: 'Ações', text: item.label, hint: item.key.toUpperCase(), open: item.id })),
    ...places.map((item) => ({ id: item.to, group: 'Ir para', text: item.label, hint: item.key, to: item.to })),
    { id: 'ajustes', group: 'Ir para', text: 'Ajustes', hint: '', to: '/ajustes' },
  ].filter((item) => item.text.toLowerCase().includes(wanted));

  function toItem(row: Found): Item {
    const offer = offers.find((item) => item.id === row.offer_id);
    const base = { id: row.type + row.id, group: groups[row.type], text: row.title, hint: row.type === 'nota' ? '' : row.hint.replace('_', ' ') };
    if (row.type === 'oferta') return { ...base, to: `/ofertas/${row.hint}` };
    if (row.type === 'movimentacao') {
      const day = row.hint.split('/').reverse().join('-');
      return { ...base, to: `/financas?ver=movimentacoes&periodo=intervalo&de=${day}&ate=${day}` };
    }
    if (offer) return { ...base, to: `/ofertas/${codeOf(offer)}${row.type === 'nota' ? '?aba=diario' : ''}` };
    // Anotação sem oferta não tem tela própria: o texto inteiro já aparece aqui.
    return row.type === 'tarefa' ? { ...base, to: '/hoje' } : base;
  }
  const searching = typed.length >= 2;
  const order = Object.values(groups);
  const results = searching && asked === typed ? (found.data ?? []).map(toItem).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)) : [];
  const items: Item[] = searching
    ? [...results, ...commands]
    : [
        ...(typed ? [] : (today?.sidebar ?? []).map((offer) => ({ id: offer.id, group: 'Ofertas em andamento', text: offer.name, hint: offer.code, to: `/ofertas/${offer.code}` }))),
        ...commands,
      ];
  const current = Math.min(at, Math.max(items.length - 1, 0));

  function change(next: string) {
    setText(next);
    setAt(0);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAsked(next.trim()), WAIT);
  }
  function choose(item: Item | undefined) {
    if (item?.open) return onOpen(item.open);
    if (!item?.to) return;
    onClose();
    void navigate(item.to);
  }
  function press(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % (items.length || 1);
      setAt(next);
      document.getElementById(`busca-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      // O código exato abre direto, sem esperar a busca responder.
      const direct = offers.find((offer) => [offer.lt_code, offer.op_code].includes(typed.toUpperCase()));
      choose(direct ? { id: direct.id, group: '', text: '', hint: '', to: `/ofertas/${codeOf(direct)}` } : items[current]);
    }
  }

  const waiting = searching && (asked !== typed || found.isPending);
  return (
    <Dialog title="Buscar" onClose={onClose}>
      <input
        autoFocus
        role="combobox"
        aria-label="Buscar ou executar"
        aria-expanded
        aria-controls="busca-lista"
        aria-activedescendant={items.length ? `busca-${current}` : undefined}
        autoComplete="off"
        placeholder="Oferta, tarefa, anotação ou ação"
        value={text}
        onChange={(event) => change(event.target.value)}
        onKeyDown={press}
        className={controlClass}
      />
      <div id="busca-lista" role="listbox" aria-label="Resultados" className="max-h-[50vh] overflow-y-auto border-t">
        {items.map((item, index) => (
          <div key={item.id}>
            {item.group !== items[index - 1]?.group && (
              <p role="presentation" className="pt-3 text-second text-pencil">
                {item.group}
              </p>
            )}
            <div
              id={`busca-${index}`}
              role="option"
              aria-selected={index === current}
              onClick={() => choose(item)}
              onPointerMove={() => index !== current && setAt(index)}
              className={`flex min-h-11 items-center justify-between gap-4 border-b px-2 py-1 ${item.to || item.open ? 'cursor-pointer' : ''} ${index === current ? 'bg-paper-mark underline underline-offset-4' : ''}`}
            >
              <span className="min-w-0 wrap-anywhere">{item.text}</span>
              <span className="shrink-0 text-second text-pencil">{item.hint}</span>
            </div>
          </div>
        ))}
      </div>
      <p role="status" className="text-second text-pencil empty:hidden">
        {found.isError && searching ? 'Não foi possível buscar. Confira a conexão.' : waiting ? 'Buscando' : searching && results.length === 0 ? 'Nada encontrado com este texto' : ''}
      </p>
    </Dialog>
  );
}
