import { monthOf } from '../../lib/date.ts';
import { useNow } from '../../lib/now.ts';
import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { useEntries } from './data.ts';
import { totals } from './logic.ts';
import { Amounts, Available } from './Summary.tsx';

/** Budget in home: il mese corrente. */
export function BudgetCard() {
  const month = monthOf(useNow().day);
  const entries = useEntries();
  const t = entries && totals(entries, month);
  return (
    <Card title="Budget" action={<OpenLink href={hrefOf('budget')} label="Budget" />}>
      {!t ? (
        <Loading />
      ) : (
        <div className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
          <Available totals={t} />
          <Amounts
            rows={[
              { label: 'Entrate', amount: t.income },
              { label: 'Fisse', amount: t.fixed },
              { label: 'Variabili', amount: t.variable },
            ]}
          />
        </div>
      )}
    </Card>
  );
}
