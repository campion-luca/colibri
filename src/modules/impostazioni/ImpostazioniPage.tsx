import { TopicsCard } from '../../topics/TopicsCard.tsx';
import { Card } from '../../ui/Card.tsx';
import { Page } from '../../ui/Page.tsx';
import { HideDoneCard } from '../todo/HideDoneCard.tsx';

export function ImpostazioniPage() {
  return (
    <Page title="Impostazioni">
      <TopicsCard />
      <HideDoneCard />
      <Card title="Calendario Apple">
        <p className="text-ink-2">Non ancora collegato</p>
      </Card>
    </Page>
  );
}
