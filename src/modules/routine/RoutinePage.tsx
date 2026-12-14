import type { Day } from '../../lib/date.ts';
import type { FieldErrors } from '../../lib/draft.ts';
import { useEdit } from '../../lib/edit.ts';
import { fmtDayNear, fmtQty } from '../../lib/format.ts';
import { useNow } from '../../lib/now.ts';
import { useTopics } from '../../topics/data.ts';
import { topicOf, type Topic } from '../../topics/logic.ts';
import { TopicDot } from '../../topics/TopicDot.tsx';
import { TopicSelect } from '../../topics/TopicSelect.tsx';
import { Button, RemoveButton } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { EditActions } from '../../ui/EditActions.tsx';
import { Field } from '../../ui/Field.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { Page } from '../../ui/Page.tsx';
import { markDone, saveRoutines, useRoutines } from './data.ts';
import {
  lateBy,
  newRoutine,
  nextOn,
  routineChanges,
  sortRoutines,
  startRoutines,
  type Routine,
  type RoutineDraftRow,
  type RoutineField,
  type RoutinesDraft,
} from './logic.ts';

export function RoutinePage() {
  const routines = useRoutines();
  const topics = useTopics();
  const today = useNow().day;
  const edit = useEdit<RoutinesDraft>();
  return (
    <Page
      title="Routine"
      actions={
        <EditActions
          edit={edit}
          start={routines && topics && (() => startRoutines(routines, topics, today))}
          write={saveRoutines}
        />
      }
    >
      <Card>
        {!routines || !topics ? (
          <Loading />
        ) : edit.draft ? (
          <EditView draft={edit.draft} topics={topics} tried={edit.tried} change={edit.change} />
        ) : routines.length ? (
          <ul className="-my-4 divide-y divide-line">
            {sortRoutines(routines, today).map((r) => (
              <RoutineRow
                key={r.id}
                routine={r}
                topic={topicOf(topics, r.topic_id)}
                today={today}
              />
            ))}
          </ul>
        ) : (
          <p className="text-ink-2">Nessuna routine. Per aggiungerne una premi Modifica.</p>
        )}
      </Card>
    </Page>
  );
}

function RoutineRow({
  routine: r,
  topic,
  today,
}: {
  routine: Routine;
  topic: Topic | undefined;
  today: Day;
}) {
  const next = nextOn(r, today);
  const late = lateBy(r, today);
  const every = r.every_days === 1 ? 'Ogni giorno' : `Ogni ${fmtQty(r.every_days)} giorni`;
  return (
    <li className="flex items-center gap-3 py-4">
      <TopicDot topic={topic} />
      <div className="min-w-0 grow num">
        <p className="font-medium wrap-anywhere">{r.name}</p>
        <p className="text-sm wrap-anywhere text-ink-2">
          {topic && `${topic.name} · `}
          {every} · {r.last_done ? `ultima volta ${fmtDayNear(r.last_done, today)}` : 'mai fatta'}
        </p>
        <p className={`mt-1 text-sm ${next <= today ? 'font-semibold' : ''}`}>
          {late
            ? `In ritardo di ${late === 1 ? '1 giorno' : `${fmtQty(late)} giorni`}`
            : next === today
              ? 'Da fare oggi'
              : `Prossima: ${fmtDayNear(next, today)}`}
        </p>
      </div>
      <Button
        look="line"
        aria-label={`Fatto: ${r.name}`}
        disabled={r.last_done === today}
        onClick={() => {
          markDone(r.id);
        }}
      >
        Fatto
      </Button>
    </li>
  );
}

function EditView({
  draft,
  topics,
  tried,
  change,
}: {
  draft: RoutinesDraft;
  topics: Topic[];
  tried: boolean;
  change: (update: (d: RoutinesDraft) => RoutinesDraft) => void;
}) {
  // prima di provare a salvare non si segnala niente
  const outcome = tried ? routineChanges(draft, '') : null;
  const errors = outcome && !outcome.ok ? outcome.errors : {};
  const setRows = (update: (rows: RoutineDraftRow[]) => RoutineDraftRow[]) => {
    change((d) => ({ ...d, rows: update(d.rows) }));
  };
  return (
    <>
      <ul className="divide-y divide-line not-empty:mb-5">
        {draft.rows.map((r) => (
          <EditRow
            key={r.id}
            row={r}
            isNew={!draft.originals.some((x) => x.id === r.id)}
            today={draft.today}
            topics={topics}
            errors={errors[r.id]}
            onChange={(patch) => {
              setRows((rows) => rows.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));
            }}
            onRemove={() => {
              setRows((rows) => rows.filter((x) => x.id !== r.id));
            }}
          />
        ))}
      </ul>
      <Button
        look="line"
        className="w-full"
        onClick={() => {
          setRows((rows) => [...rows, newRoutine(crypto.randomUUID())]);
        }}
      >
        + Aggiungi routine
      </Button>
    </>
  );
}

function EditRow({
  row,
  isNew,
  today,
  topics,
  errors,
  onChange,
  onRemove,
}: {
  row: RoutineDraftRow;
  isNew: boolean;
  today: Day;
  topics: Topic[];
  errors: FieldErrors<RoutineField> | undefined;
  onChange: (patch: Partial<RoutineDraftRow>) => void;
  onRemove: () => void;
}) {
  const text = (field: RoutineField) => ({
    autoComplete: 'off',
    value: row[field],
    error: errors?.[field],
    onChange: (e: { target: { value: string } }) => {
      onChange({ [field]: e.target.value });
    },
  });
  return (
    <li className="py-5 first:pt-0">
      <div className="flex items-start gap-2">
        {/* si arriva qui dal pulsante "Aggiungi": si scrive subito */}
        <Field label="Nome" className="grow" autoFocus={isNew} {...text('name')} />
        <div className="pt-6.5">
          <RemoveButton label={`Elimina ${row.name || 'riga'}`} onClick={onRemove} />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 items-start gap-3 lg:grid-cols-3">
        <Field label="Ogni quanti giorni" inputMode="numeric" placeholder="7" {...text('every')} />
        <Field label="Ultima volta" type="date" max={today} {...text('lastDone')} />
        <TopicSelect
          className="max-lg:col-span-2"
          topics={topics}
          value={row.topicId}
          onChange={(topicId) => {
            onChange({ topicId });
          }}
        />
      </div>
    </li>
  );
}
