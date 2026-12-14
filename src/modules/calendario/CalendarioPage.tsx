import { Card } from '../../ui/Card.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { MonthNav } from '../../ui/MonthNav.tsx';
import { Page } from '../../ui/Page.tsx';
import { DayPanel } from './DayPanel.tsx';
import { Legend } from './Legend.tsx';
import { MonthGrid } from './MonthGrid.tsx';
import { useCalendar } from './useCalendar.ts';

export function CalendarioPage() {
  const calendar = useCalendar();
  const { data, month, selected, selectMonth } = calendar;
  return (
    <Page title="Calendario">
      <MonthNav month={month} onChange={selectMonth} />
      {!data ? (
        <Card>
          <Loading />
        </Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
          <Card>
            <MonthGrid titles calendar={calendar} items={data.items} />
            <Legend topics={data.topics} />
          </Card>
          <Card>
            <DayPanel day={selected} items={data.items.get(selected) ?? []} />
          </Card>
        </div>
      )}
    </Page>
  );
}
