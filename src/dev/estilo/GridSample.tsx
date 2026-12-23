import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Ratio } from '@/components/ui/Feedback';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { Amount, Table, type Column } from '@/components/ui/Table';
import { Tabs } from '@/components/ui/Tabs';

type Line = { offer: string; net: number | null; ads: number | null; contribution: number | null };

const lines: Line[] = [
  { offer: 'LT-001 Faça em Drywall', net: 123456, ads: 78111, contribution: 45345 },
  { offer: 'LT-002 Bichos que Mexem', net: 7177, ads: 11215, contribution: -4038 },
  { offer: 'LT-003 Letra de Adulto', net: null, ads: null, contribution: null },
];

const columns: Column<Line>[] = [
  { key: 'offer', label: 'Oferta', cell: (line) => line.offer },
  { key: 'net', label: 'Líquida (R$)', figures: true, cell: (line) => <Amount cents={line.net} /> },
  { key: 'ads', label: 'Anúncio (R$)', figures: true, cell: (line) => <Amount cents={line.ads} /> },
  { key: 'contribution', label: 'Contribuição (R$)', figures: true, cell: (line) => <Amount cents={line.contribution} /> },
];

type View = 'result' | 'tests';

/** Folha quadriculada, com a cara que Finanças vai ter. */
export function GridSample() {
  const [view, setView] = useState<View>('result');
  return (
    <Sheet paper="grid" className="border-t">
      <PageTitle>Finanças</PageTitle>
      <Tabs
        label="Exemplo de abas"
        value={view}
        onChange={setView}
        tabs={[
          {
            value: 'result',
            label: 'Resultado',
            content: <Table caption="Resultado por oferta" columns={columns} rows={lines} rowKey={(line) => line.offer} />,
          },
          {
            value: 'tests',
            label: 'Testes',
            content: (
              <div className="grid gap-6 pb-4 sm:grid-cols-2">
                <Ratio label="Gasto da rodada" value={18000} max={25000} text="R$ 180,00 de R$ 250,00" />
                <Ratio label="CPA contra o máximo" value={2600} max={2074} text="R$ 26,00 de R$ 20,74" />
              </div>
            ),
          },
        ]}
      />
      <section className="flex flex-col gap-4">
        <SectionTitle>Rodada atual</SectionTitle>
        <div className="-mx-2 grid gap-6 bg-paper p-2 sm:grid-cols-2">
          <Ratio label="Vendas" value={9} max={25} text="9 de 25" />
          <Ratio label="Gasto da rodada" value={26100} max={25000} text="R$ 261,00 de R$ 250,00" />
        </div>
        <div className="flex w-fit flex-wrap gap-3 bg-paper">
          <Button kind="main">Conferir saldo</Button>
          <Button>Registrar saque</Button>
          <Button>Pagar anúncio</Button>
        </div>
      </section>
    </Sheet>
  );
}
