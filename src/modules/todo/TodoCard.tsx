import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';

/** To do in home. */
export function TodoCard() {
  return (
    <Card title="To do" action={<OpenLink href={hrefOf('todo')} label="To do" />}>
      <p className="text-ink-2">Arriva con la fase 3.</p>
    </Card>
  );
}
