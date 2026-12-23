import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Field';
import { PageTitle, SectionTitle, Sheet } from '@/components/ui/Sheet';
import { isLegible, saveLegible } from '@/lib/legible';
import { signOut } from '@/lib/session';

/** Por enquanto, só aparência e sair. As outras seções chegam no Bloco 4. */
export function SettingsPage() {
  const [legible, setLegible] = useState(isLegible);
  return (
    <Sheet>
      <PageTitle>Ajustes</PageTitle>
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
      <div>
        <Button onClick={() => void signOut()}>Sair</Button>
      </div>
    </Sheet>
  );
}
