/** Ações que abrem de qualquer tela, com a letra de cada uma. */
export const actions = [
  { id: 'numbers', key: 'n', label: 'Números do dia' },
  { id: 'task', key: 't', label: 'Nova tarefa ou entrega' },
  { id: 'money', key: 'm', label: 'Nova movimentação' },
  { id: 'idea', key: 'i', label: 'Nova ideia' },
  { id: 'note', key: 'd', label: 'Decisão ou aprendizado' },
] as const;
export type ActionId = (typeof actions)[number]['id'];
export type Overlay = ActionId | 'search' | 'help';

export const places = [
  { key: '1', label: 'Hoje', to: '/hoje' },
  { key: '2', label: 'Ofertas', to: '/ofertas' },
  { key: '3', label: 'Finanças', to: '/financas' },
  { key: '4', label: 'Planejamento', to: '/planejamento' },
] as const;

/** O que uma tecla pede. null quando a pessoa está digitando ou há algo aberto por cima. */
export function readKey(event: KeyboardEvent): { open: Overlay } | { to: string } | null {
  const key = event.key.toLowerCase();
  const covered = document.querySelector('[role="dialog"],[role="menu"],[role="listbox"]') !== null;
  if ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'k') {
    event.preventDefault();
    return covered ? null : { open: 'search' };
  }
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || covered) return null;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input:not([type="checkbox"],[type="radio"]),textarea,select'))) return null;
  if (event.key === '?') return { open: 'help' };
  const action = actions.find((item) => item.key === key);
  if (action) return { open: action.id };
  const place = places.find((item) => item.key === key);
  return place ? { to: place.to } : null;
}
