import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';

/** Budget in home. */
export function BudgetCard() {
  return (
    <Card title="Budget" action={<OpenLink href={hrefOf('budget')} label="Budget" />}>
      <p className="text-ink-2">Arriva con la fase 4.</p>
    </Card>
  );
}
