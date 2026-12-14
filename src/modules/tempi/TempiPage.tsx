import { useEdit } from '../../lib/edit.ts';
import { fmtDuration } from '../../lib/format.ts';
import { Card } from '../../ui/Card.tsx';
import { EditActions } from '../../ui/EditActions.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { Page } from '../../ui/Page.tsx';
import { saveTimings, useTimings, useTimingSets } from './data.ts';
import { EditView } from './EditView.tsx';
import {
  byPosition,
  startTimings,
  timingsIn,
  totalMinutes,
  type Timing,
  type TimingSet,
  type TimingsDraft,
} from './logic.ts';

export function TempiPage() {
  const timings = useTimings();
  const sets = useTimingSets();
  const edit = useEdit<TimingsDraft>();
  return (
    <Page
      title="Tempi"
      actions={
        <EditActions
          edit={edit}
          start={timings && sets && (() => startTimings(timings, sets))}
          write={saveTimings}
        />
      }
    >
      {!timings || !sets ? (
        <Card>
          <Loading />
        </Card>
      ) : edit.draft ? (
        <EditView draft={edit.draft} tried={edit.tried} change={edit.change} />
      ) : (
        <ReadView timings={timings} sets={sets} />
      )}
    </Page>
  );
}

function ReadView({ timings, sets }: { timings: Timing[]; sets: TimingSet[] }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card title="Misure">
        {timings.length ? (
          <ul className="divide-y divide-line">
            {[...timings].sort(byPosition).map((t) => (
              <li key={t.id} className="flex justify-between gap-4 py-2.5">
                <span className="min-w-0 wrap-anywhere">{t.name}</span>
                <span className="flex-none whitespace-nowrap num">{fmtDuration(t.minutes)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-2">Nessuna misura. Per aggiungerne una premi Modifica.</p>
        )}
      </Card>
      <Card title="Combinazioni">
        {sets.length ? (
          <ul className="divide-y divide-line">
            {[...sets].sort(byPosition).map((s) => {
              const mine = timingsIn(s, timings);
              return (
                <li key={s.id} className="py-2.5">
                  <div className="flex justify-between gap-4 font-medium">
                    <span className="min-w-0 wrap-anywhere">{s.name}</span>
                    <span className="flex-none whitespace-nowrap num">
                      {fmtDuration(totalMinutes(mine))}
                    </span>
                  </div>
                  <p className="text-sm wrap-anywhere text-ink-2 num">
                    {mine.map((t) => `${t.name} ${t.minutes}`).join(' + ')}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-ink-2">
            Nessuna combinazione. Somma più misure sotto un nome, per esempio “Palestra”.
          </p>
        )}
      </Card>
    </div>
  );
}
