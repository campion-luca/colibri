import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { MonthNav } from '../../ui/MonthNav.tsx';
import { DayPanel } from './DayPanel.tsx';
import { Legend } from './Legend.tsx';
import { MonthGrid } from './MonthGrid.tsx';
import { useCalendar } from './useCalendar.ts';

/** Calendario in home: il mese con i soli simboli e accanto il giorno scelto. */
export function CalendarioCard() {
  const calendar = useCalendar();
  const { data, month, selected, selectMonth } = calendar;
  return (
    <Card title="Calendario" action={<OpenLink href={hrefOf('calendario')} label="Calendario" />}>
      {!data ? (
        <Loading />
      ) : (
        <div className="grid items-start gap-x-8 gap-y-5 lg:grid-cols-[3fr_2fr]">
          <div className="min-w-0">
            <MonthNav onCard month={month} onChange={selectMonth} />
            <MonthGrid calendar={calendar} items={data.items} />
            <Legend topics={data.topics} />
          </div>
          <DayPanel day={selected} items={data.items.get(selected) ?? []} />
        </div>
      )}
    </Card>
  );
}
