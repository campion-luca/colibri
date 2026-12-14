import { Card } from '../../ui/Card.tsx';
import { Page } from '../../ui/Page.tsx';

export function TodoPage() {
  return (
    <Page title="To do">
      <Card>
        <p className="text-ink-2">Arriva con la fase 3.</p>
      </Card>
    </Page>
  );
}
