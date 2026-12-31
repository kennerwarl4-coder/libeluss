// Escolhe o próximo passo de Hoje pelo que existe agora, sem depender de hora nem de fase.
import { codeOf, stageLabel, type OfferRow } from './domain';
import { isOpen, type Today } from './today';

export type Step = {
  /** Identifica o passo, para "Agora não" valer só para ele. */
  id: string;
  title: string;
  why: string;
  button: string;
  go: { to: string } | { do: 'numbers' | 'close' } | { finish: string };
  /** Segundo caminho, quando ajuda. */
  also?: { label: string; to: string };
  /** Título pronto para virar entrega de hoje. */
  delivery?: { title: string; offer: string; code: string };
  /** Alertas que dizem a mesma coisa e somem enquanto este passo está à vista. */
  hides: string[];
};

const building = ['estruturacao', 'producao', 'pronta'];

/** Sem oferta em construção, o próximo passo depende das ideias, que Hoje não traz. */
export const needsIdeas = (today: Today) => !today.closed && !today.sidebar.some((offer) => building.includes(offer.stage));

/** Todos os passos possíveis, do mais urgente ao menos. Sem `offers`, as ideias ainda não foram lidas. A tela mostra o primeiro que não foi pulado. */
export function nextSteps(today: Today, offers?: OfferRow[]): Step[] {
  const steps: Step[] = [];
  const missing = today.yesterday.filter((row) => !row.saved);
  if (missing.length > 0) {
    steps.push({
      id: 'numeros',
      title: 'Registre os números de ontem',
      why: missing.map((row) => `${row.code} ${row.name}`).join(', '),
      button: 'Registrar números',
      go: { do: 'numbers' },
      hides: ['sem_numeros'],
    });
  }
  for (const alert of today.alerts.filter((item) => item.kind === 'teste')) {
    const code = /^LT-\d+/.exec(alert.title)?.[0] ?? '';
    steps.push({
      id: `veredito-${code}`,
      title: alert.title,
      why: 'Decida antes de gastar mais em anúncio.',
      button: 'Dar veredito',
      go: { to: `/ofertas/${code}?aba=resultados&veredito=1` },
      hides: [alert.title],
    });
  }
  if (today.closed) return steps;

  const { cash } = today;
  if (cash.bank === 0 && cash.committed === 0 && today.contribution_7d === null) {
    steps.push({
      id: 'saldo',
      title: 'Coloque quanto você tem na conta',
      why: 'Sem isso, o sistema não sabe quanto você pode gastar.',
      button: 'Colocar saldo',
      go: { to: '/ajustes' },
      hides: ['caixa', 'reserva'],
    });
  }

  const open = today.deliveries.filter((row) => isOpen(row) && row.status !== 'bloqueada' && !row.id.startsWith('nova-'));
  const current = open.find((row) => row.is_main) ?? open[0];
  if (current) {
    steps.push({
      id: `entrega-${current.id}`,
      title: current.title,
      why: 'É a sua entrega de agora. Terminou, conclua com a prova.',
      button: 'Concluir agora',
      go: { finish: current.id },
      ...(current.code && { also: { label: `Abrir ${current.code}`, to: `/ofertas/${current.code}` } }),
      hides: [],
    });
  } else if (today.deliveries.some((row) => row.status === 'concluida')) {
    steps.push({ id: 'fechar', title: 'Feche o dia', why: 'As entregas de hoje saíram.', button: 'Ir para o fechamento', go: { do: 'close' }, hides: [] });
  }

  return [...steps, ...offerSteps(today), ...(offers && needsIdeas(today) ? ideaSteps(offers) : [])];
}

function offerSteps(today: Today): Step[] {
  const taken = new Set(today.deliveries.map((row) => row.offer_id));
  const money = today.cash.available_tests > 0;
  // A mais adiantada primeiro: é a que está mais perto de dar dinheiro.
  const rows = [...today.sidebar].sort((a, b) => building.indexOf(b.stage) - building.indexOf(a.stage));
  return rows.flatMap((offer): Step[] => {
    if (taken.has(offer.id)) return [];
    const name = `${offer.code} ${offer.name}`;
    if (offer.stage === 'pronta' && !money) {
      return [
        {
          id: `verba-${offer.id}`,
          title: `${name} está pronta, mas falta verba para o teste`,
          why: 'Defina a verba de testes, ou confira o saldo e a reserva.',
          button: 'Ver verba',
          go: { to: '/financas?ver=testes' },
          hides: ['caixa'],
        },
      ];
    }
    if (offer.stage === 'pronta') {
      return [
        {
          id: `teste-${offer.id}`,
          title: `Abra o teste da ${name}`,
          why: 'Ela está pronta. Parada, não vende.',
          button: 'Abrir teste',
          go: { to: `/ofertas/${offer.code}?teste=1` },
          delivery: { title: `Abrir o teste da ${offer.code}`, offer: offer.id, code: offer.code },
          hides: [],
        },
      ];
    }
    if (offer.stage !== 'estruturacao' && offer.stage !== 'producao') return [];
    const next = offer.stage === 'producao' ? stageLabel.pronta : stageLabel.producao;
    return [
      {
        id: `avancar-${offer.id}`,
        title: `Continue a ${name}`,
        why: `Está em ${stageLabel[offer.stage]}. O resumo mostra o que falta para ${next}.`,
        button: 'Ver o que falta',
        go: { to: `/ofertas/${offer.code}` },
        delivery: { title: `Levar a ${offer.code} para ${next}`, offer: offer.id, code: offer.code },
        hides: [],
      },
    ];
  });
}

function ideaSteps(offers: OfferRow[]): Step[] {
  const active = offers.filter((offer) => offer.status === 'ativa');
  const best = (stage: string) => active.filter((offer) => offer.stage === stage).sort((a, b) => (b.score ?? -1) - (a.score ?? -1))[0];
  const chosen = best('selecionada');
  const studied = best('pesquisa');
  const ideas = active.filter((offer) => offer.stage === 'ideia').length;
  const steps: Step[] = [];
  const add = (offer: OfferRow, title: string, why: string) =>
    steps.push({ id: `ideia-${offer.id}`, title, why, button: 'Abrir', go: { to: `/ofertas/${codeOf(offer)}` }, delivery: { title, offer: offer.id, code: codeOf(offer) }, hides: [] });
  if (chosen) add(chosen, `Comece a montar ${chosen.name}`, 'Você já escolheu esta. Falta definir preço e promessa.');
  if (studied) add(studied, `Termine a pesquisa de ${studied.name}`, 'Junte provas de que vende e decida se ela segue.');
  if (ideas > 0) {
    steps.push({
      id: 'ideias',
      title: 'Escolha uma ideia para pesquisar',
      why: ideas === 1 ? 'Você tem 1 ideia guardada.' : `Você tem ${ideas} ideias guardadas. Pegue uma só.`,
      button: 'Ver ideias',
      go: { to: '/ofertas?ver=oportunidades' },
      hides: [],
    });
  }
  if (active.length === 0) {
    steps.push({
      id: 'primeira',
      title: 'Coloque sua primeira oferta',
      why: 'Já tem uma pronta ou rodando? O cadastro é curto. Se é só ideia, use o botão anotar.',
      button: 'Cadastrar oferta',
      go: { to: '/ofertas?novo=1' },
      hides: [],
    });
  }
  return steps;
}
