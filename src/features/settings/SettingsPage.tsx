import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Field';
import { Loaded } from '@/components/ui/Loaded';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { isLegible, saveLegible } from '@/lib/legible';
import { workspaceQuery } from '@/lib/queries';
import { signOut } from '@/lib/session';
import { DataSection } from './DataSection';
import { Limits, Money, Operation } from './Preferences';
import { Routines } from './Routines';

export function SettingsPage() {
  const [legible, setLegible] = useState(isLegible);
  const workspace = useQuery(workspaceQuery);
  return (
    <Sheet>
      <PageTitle aside="Cada campo salva sozinho quando você sai dele.">Ajustes</PageTitle>
      <Loaded query={workspace} rows={6}>
        {(data) => (
          <>
            <Operation workspace={data} />
            <Money workspace={data} />
            <Limits workspace={data} />
          </>
        )}
      </Loaded>
      <Routines />
      <section className="flex flex-col items-start gap-2">
        <SectionTitle>Aparência</SectionTitle>
        <Checkbox
          label="Modo legível: letra do sistema, mais contraste e sem pauta"
          checked={legible}
          onChange={(event) => {
            setLegible(event.target.checked);
            saveLegible(event.target.checked);
          }}
        />
      </section>
      <DataSection />
      <div>
        <Button onClick={() => void signOut()}>Sair</Button>
      </div>
    </Sheet>
  );
}
