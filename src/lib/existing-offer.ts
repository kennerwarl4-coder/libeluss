// Cadastra de uma vez uma oferta que já existia fora do sistema, sem passar etapa por etapa.
import { codeOf, stages, type Stage } from './domain';
import { addAsset, addItem, createIdea, moveOffer, updateOffer } from './rpc';

export type ExistingOffer = {
  name: string;
  /** Até onde ela já chegou. Teste só se abre com orçamento e regra. */
  stage: 'producao' | 'pronta';
  price: number;
  maxCpa: number | null;
  page: string;
  checkout: string;
};
const REASON = 'Já existia antes do sistema';

/** "loja.com/x" vira "https://loja.com/x". Vazio continua vazio. */
export function asLink(text: string): string {
  const clean = text.trim();
  return clean === '' || /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
}

/**
 * Cada cadastro guarda o que já gravou. Se a conexão cair no meio, tentar de novo
 * continua de onde parou, sem criar a oferta duas vezes.
 */
export function existingOfferSaver() {
  const done = new Set<string>();
  let id = '';
  let code = '';
  const once = async (name: string, work: () => Promise<unknown>) => {
    if (done.has(name)) return;
    await work();
    done.add(name);
  };
  return async (input: ExistingOffer): Promise<string> => {
    await once('ideia', async () => {
      id = await createIdea(input.name);
    });
    await updateOffer(id, { name: input.name, legal_ok: true, feasible_ok: true, guarantee_days: 7, est_price_cents: input.price, max_cpa_cents: input.maxCpa });
    await once('plano', () =>
      addItem(id, { kind: 'plano', name: 'Principal', price_cents: input.price, position: 1, checkout_url: asLink(input.checkout) || null }),
    );
    if (input.page.trim()) await once('pagina', () => addAsset(id, { kind: 'pagina', title: 'Página de vendas', url: asLink(input.page), price_cents: null }));
    const path: Stage[] = stages.slice(1, stages.indexOf(input.stage) + 1);
    for (const stage of path) {
      await once(stage, async () => {
        const moved = await moveOffer(id, stage, REASON);
        code = codeOf({ lt_code: moved.lt_code, op_code: code });
      });
    }
    return code;
  };
}
