import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';

/** Calendario in home. */
export function CalendarioCard() {
  return (
    <Card title="Calendario" action={<OpenLink href={hrefOf('calendario')} label="Calendario" />}>
      <p className="text-ink-2">Arriva con la fase 6.</p>
    </Card>
  );
}
