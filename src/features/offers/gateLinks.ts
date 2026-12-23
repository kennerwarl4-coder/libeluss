// Leva de cada item do portão até o campo que resolve. Os nomes vêm da função gate() do banco.
const places: Record<string, [tab: string, field: string]> = {
  'Público definido': ['estrategia', 'audience'],
  'Problema em uma frase': ['estrategia', 'problem'],
  '3 evidências de demanda com link': ['estrategia', 'evidencia'],
  '2 concorrentes com preço': ['estrategia', 'concorrente'],
  'Filtro jurídico aprovado': ['estrategia', 'legal_ok'],
  'Dá para produzir em até 10 dias': ['estrategia', 'feasible_ok'],
  'Nota calculada': ['estrategia', 's_demand'],
  'Preço estimado': ['composicao', 'est_price_cents'],
  Promessa: ['estrategia', 'promise'],
  Mecanismo: ['estrategia', 'mechanism'],
  'Pelo menos 1 entregável': ['composicao', 'entregavel'],
  'Pelo menos 1 plano com preço': ['composicao', 'plano'],
  'Garantia de 7 dias ou mais': ['composicao', 'guarantee_days'],
  'CPA máximo calculado': ['composicao', 'max_cpa_cents'],
  'Checklist essencial completo': ['producao', 'frentes'],
};

export function gateLink(code: string, item: string): string {
  const [tab, field] = places[item] ?? ['resumo', ''];
  return `/ofertas/${code}?aba=${tab}${field && `#${field}`}`;
}
