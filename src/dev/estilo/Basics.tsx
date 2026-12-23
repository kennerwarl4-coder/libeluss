import { Icon, type IconName } from '@/components/app/Icon';
import { Tag } from '@/components/ui/List';
import { SectionTitle } from '@/components/ui/Sheet';

const colors = [
  ['paper', 'Fundo', 'bg-paper'],
  ['paper-side', 'Barra lateral', 'bg-paper-side'],
  ['paper-mark', 'Linha destacada', 'bg-paper-mark'],
  ['note', 'Alerta principal', 'bg-note'],
  ['line', 'Bordas', 'bg-line'],
  ['rule', 'Pauta', 'bg-rule'],
  ['margin', 'Margem', 'bg-margin'],
  ['ink', 'Tinta', 'bg-ink'],
  ['pencil', 'Lápis', 'bg-pencil'],
  ['red', 'Negativo', 'bg-red'],
  ['green', 'Positivo', 'bg-green'],
  ['amber', 'Atenção', 'bg-amber'],
] as const;

const icons: { name: IconName; label: string }[] = [
  { name: 'hoje', label: 'Hoje' },
  { name: 'ofertas', label: 'Ofertas' },
  { name: 'anotar', label: 'anotar' },
  { name: 'financas', label: 'Finanças' },
  { name: 'planejamento', label: 'Planejamento' },
  { name: 'ajustes', label: 'Ajustes' },
  { name: 'conhecimento', label: 'Conhecimento, só na fase 2' },
];

export function Basics() {
  return (
    <>
      <section className="flex flex-col gap-4">
        <SectionTitle>Cores</SectionTitle>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {colors.map(([name, use, className]) => (
            <li key={name}>
              <div className={`h-12 rounded-sheet border ${className}`} />
              <p>{use}</p>
              <p className="text-second text-pencil">{name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Letra</SectionTitle>
        <p className="text-title">Título da página</p>
        <p className="text-section">Título de seção</p>
        <p className="max-w-[68ch]">
          Texto, botões e campos. A regra foi gravada antes do gasto e não muda depois. Ação, coração, você, três, avó.
        </p>
        <p className="text-second text-pencil">Texto secundário</p>
        <p className="text-min font-regular text-pencil">Menor texto permitido</p>
        <p className="text-stat font-regular">R$ 1.234,56</p>
        <p className="figures">1.234,56 em tabela</p>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Ícones</SectionTitle>
        <ul className="flex flex-wrap gap-x-8 gap-y-4">
          {icons.map(({ name, label }) => (
            <li key={name} className="flex items-center gap-2">
              <Icon name={name} />
              <span className="text-second text-pencil">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle>Etiquetas</SectionTitle>
        <div className="flex flex-wrap gap-3">
          <Tag>prevista</Tag>
          <Tag tone="green">concluída</Tag>
          <Tag tone="amber">atenção</Tag>
          <Tag tone="red">vencida</Tag>
        </div>
      </section>
    </>
  );
}
