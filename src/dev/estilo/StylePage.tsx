import { useState } from 'react';
import type { IconName } from '@/components/app/Icon';
import { AnnotateButton, SidebarItem } from '@/components/app/SidebarItems';
import { Checkbox } from '@/components/ui/Field';
import { PageTitle, Sheet } from '@/components/ui/Sheet';
import { isLegible, saveLegible } from '@/lib/legible';
import { notify } from '@/lib/notify';
import { Basics } from './Basics';
import { Controls } from './Controls';
import { GridSample } from './GridSample';
import { RuledSample } from './RuledSample';

const before: { icon: IconName; label: string }[] = [
  { icon: 'hoje', label: 'Hoje' },
  { icon: 'ofertas', label: 'Ofertas' },
];
const after: { icon: IconName; label: string }[] = [
  { icon: 'financas', label: 'Finanças' },
  { icon: 'planejamento', label: 'Planejamento' },
];

/** Mostruário de componentes. Todos os nomes e números aqui são exemplos. */
export function StylePage() {
  const [current, setCurrent] = useState('Hoje');
  const [legible, setLegible] = useState(isLegible);

  const item = ({ icon, label }: { icon: IconName; label: string }) => (
    <SidebarItem key={label} icon={icon} label={label} active={current === label} onClick={() => setCurrent(label)} />
  );

  return (
    <div className="pb-16 md:pb-0 md:pl-20">
      <nav
        aria-label="Exemplo da barra lateral"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-paper-side md:inset-y-0 md:right-auto md:w-20 md:flex-col md:border-t-0 md:border-r md:py-4"
      >
        {before.map(item)}
        <AnnotateButton onClick={() => notify('Aqui abrem as ações rápidas')} />
        {after.map(item)}
        <div className="hidden md:mt-auto md:block">
          <SidebarItem icon="ajustes" label="Ajustes" active={current === 'Ajustes'} onClick={() => setCurrent('Ajustes')} />
        </div>
      </nav>
      <main>
        <Sheet>
          <PageTitle aside="Mostruário para aprovar o visual. Nomes e números são exemplos.">Estilo</PageTitle>
          <Checkbox
            label="Modo legível"
            checked={legible}
            onChange={(event) => {
              setLegible(event.target.checked);
              saveLegible(event.target.checked);
            }}
          />
        </Sheet>
        <RuledSample />
        <GridSample />
        <Sheet>
          <Basics />
          <Controls />
        </Sheet>
      </main>
    </div>
  );
}
