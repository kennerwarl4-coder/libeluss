import { useQueryClient } from '@tanstack/react-query';
import type { Check, Offer, OfferPatch } from '@/lib/domain';
import { useAction } from '@/lib/queries';
import { updateCheck, updateOffer } from '@/lib/rpc';

/** Muda a oferta aberta na tela, sem esperar o banco. */
function useOfferOnScreen(id: string) {
  const client = useQueryClient();
  return (edit: (offer: Offer) => Offer) => {
    // Uma leitura já a caminho traria o valor antigo de volta.
    void client.cancelQueries({ queryKey: ['offer'] });
    // O histórico usa a mesma família de chaves e é uma lista, sem itens.
    client.setQueriesData<Offer>({ queryKey: ['offer'] }, (offer) =>
      offer && 'offer_items' in offer && offer.id === id ? edit(offer) : offer,
    );
  };
}

/** Só os campos que a mudança toca, com o valor de antes. */
const before = <T extends object>(whole: T, patch: Partial<T>) =>
  Object.fromEntries(Object.keys(patch).map((key) => [key, whole[key as keyof T]])) as Partial<T>;

/** Campos da oferta: aparecem na hora e voltam ao que eram se o banco recusar. */
export function usePatch(offer: Offer) {
  const show = useOfferOnScreen(offer.id);
  const action = useAction((patch: OfferPatch) => updateOffer(offer.id, patch), 'text');
  return {
    error: action.error,
    push: (patch: OfferPatch) => {
      const old = before<OfferPatch>(offer, patch);
      show((now) => ({ ...now, ...patch }));
      action.runAsync(patch).catch(() => show((now) => ({ ...now, ...old })));
    },
  };
}

/** O mesmo para um item do checklist. */
export function useCheckPatch(offer: Offer, check: Check) {
  const show = useOfferOnScreen(offer.id);
  const action = useAction((patch: Partial<Check>) => updateCheck(check.id, patch), 'text');
  const apply = (patch: Partial<Check>) =>
    show((now) => ({
      ...now,
      checklist_items: now.checklist_items.map((item) => (item.id === check.id ? { ...item, ...patch } : item)),
    }));
  return {
    error: action.error,
    push: (patch: Partial<Check>) => {
      const old = before(check, patch);
      apply(patch);
      action.runAsync(patch).catch(() => apply(old));
    },
  };
}
