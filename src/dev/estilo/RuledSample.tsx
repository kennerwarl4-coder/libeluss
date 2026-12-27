import { Button } from '@/components/ui/Button';
import { CalcHint } from '@/components/ui/CalcHint';
import { List, Row, Struck, Tag } from '@/components/ui/List';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { formatMoney } from '@/lib/money';
import { notify } from '@/lib/notify';

const stats = [
  {
    label: 'caixa disponível',
    value: formatMoney(84000),
    formula: 'Saldo em conta − reserva − imposto − comprometido',
    period: 'agora',
    source: 'movimentações confirmadas',
  },
  {
    label: 'contribuição em 7 dias',
    value: 'sem dados',
    formula: 'Receita líquida − custo de anúncio − despesas da oferta',
    period: 'últimos 7 dias, sem contar hoje',
    source: 'números do dia',
  },
  {
    label: 'ofertas validadas',
    value: '0 de 3',
    formula: 'Ofertas ativas na etapa Validada',
    period: 'agora',
    source: 'vereditos',
  },
];

/** Folha pautada, com a cara que a tela Hoje vai ter. */
export function RuledSample() {
  return (
    <Sheet paper="ruled" className="border-t">
      <PageTitle aside="2 de 5 dias válidos nesta semana">Quarta, 23 de dezembro</PageTitle>

      <dl className="-ml-2 flex w-fit max-w-full flex-wrap gap-x-12 gap-y-2 bg-paper pr-4 pl-2">
        {stats.map(({ label, value, ...hint }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-second text-pencil">{label}</dt>
            <dd className="text-stat font-regular">
              <CalcHint name={label} {...hint}>
                {value}
              </CalcHint>
            </dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-4">
        <SectionTitle>Atenção</SectionTitle>
        <List label="Alertas">
          <Row tone="note" title="LT-001: chegou ao ponto de veredito" action={<Button>Dar veredito</Button>} />
          <Row tone="mark" title="LT-001: sem números de ontem" action={<Button>Registrar</Button>} />
          <Row tone="mark" title="Caixa disponível abaixo do valor de um teste" action={<Button>Ver caixa</Button>} />
        </List>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Entregas</SectionTitle>
        <List label="Entregas de hoje">
          <Row
            title={<span className="text-section">1. Conferir a compra de teste</span>}
            detail="LT-001, entrega principal"
            action={
              <Button kind="main" onClick={() => notify('Entrega concluída', () => notify('Voltou para a lista'))}>
                Concluir
              </Button>
            }
          />
          <Row
            title={<Struck>2. Revisar os botões da página de vendas e a chamada do plano completo</Struck>}
            detail="Prova: link da página. Moveu: etapa"
            action={<Tag tone="green">concluída</Tag>}
          />
          <Row
            title="3. Gravar 2 criativos novos"
            detail={<span className="text-red">Bloqueada: falta a foto do painel</span>}
            action={<Button kind="quiet">Mais</Button>}
          />
        </List>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Oportunidades</SectionTitle>
        <List label="Oportunidades">
          <Row holes title="Bichos que Mexem" detail="OP-004, Pesquisa, nota 80" action={<Button>Selecionar</Button>} />
          <Row holes title="Letra de Adulto" detail="OP-005, Ideia, sem nota" action={<Button>Pesquisar</Button>} />
        </List>
      </section>
    </Sheet>
  );
}
