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
import { Meter } from '../../ui/Meter.tsx';
import { Page } from '../../ui/Page.tsx';
import { restock, saveSupplies, useSupplies } from './data.ts';
import {
  endsOn,
  daysLeft,
  isFresh,
  leftOn,
  newSupply,
  sortSupplies,
  startSupplies,
  supplyChanges,
  type SuppliesDraft,
  type Supply,
  type SupplyDraftRow,
  type SupplyField,
} from './logic.ts';

export function ScortePage() {
  const supplies = useSupplies();
  const topics = useTopics();
  const today = useNow().day;
  const edit = useEdit<SuppliesDraft>();
  return (
    <Page
      title="Scorte"
      actions={
        <EditActions
          edit={edit}
          start={supplies && topics && (() => startSupplies(supplies, topics, today))}
          write={saveSupplies}
        />
      }
    >
      <Card>
        {!supplies || !topics ? (
          <Loading />
        ) : edit.draft ? (
          <EditView draft={edit.draft} topics={topics} tried={edit.tried} change={edit.change} />
        ) : supplies.length ? (
          <ul className="-my-4 divide-y divide-line">
            {sortSupplies(supplies).map((s) => (
              <SupplyRow key={s.id} supply={s} topic={topicOf(topics, s.topic_id)} today={today} />
            ))}
          </ul>
        ) : (
          <p className="text-ink-2">Nessuna scorta. Per aggiungerne una premi Modifica.</p>
        )}
      </Card>
    </Page>
  );
}

function SupplyRow({
  supply: s,
  topic,
  today,
}: {
  supply: Supply;
  topic: Topic | undefined;
  today: Day;
}) {
  const left = leftOn(s, today);
  const quantity = `${fmtQty(left)} ${s.unit} su ${fmtQty(s.pack_size)} ${s.unit}`;
  const days = daysLeft(s, today);
  return (
    <li className="py-4">
      <div className="flex items-center gap-3">
        <TopicDot topic={topic} />
        <div className="min-w-0 grow">
          <p className="font-medium wrap-anywhere">{s.name}</p>
          {topic && <p className="text-sm wrap-anywhere text-ink-2">{topic.name}</p>}
        </div>
        <Button
          look="line"
          aria-label={`Ricomprato: ${s.name}`}
          disabled={isFresh(s, today)}
          onClick={() => {
            restock(s);
          }}
        >
          Ricomprato
        </Button>
      </div>
      <div className="mt-3">
        <Meter label={`Rimasto di ${s.name}`} value={left / s.pack_size} text={quantity} />
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-6 text-sm text-ink-2 num">
        <p>Rimasto: {quantity}</p>
        <p className={days !== null && days <= 0 ? 'font-semibold text-ink' : undefined}>
          {endText(endsOn(s), days, today)}
        </p>
      </div>
    </li>
  );
}

function endText(end: Day | null, days: number | null, today: Day): string {
  if (end === null || days === null) return 'Senza data di fine';
  if (days < 0) return `Finita ${fmtDayNear(end, today)}`;
  if (days === 0) return 'Finisce oggi';
  return `${days === 1 ? '1 giorno' : `${fmtQty(days)} giorni`}, finisce ${fmtDayNear(end, today)}`;
}

function EditView({
  draft,
  topics,
  tried,
  change,
}: {
  draft: SuppliesDraft;
  topics: Topic[];
  tried: boolean;
  change: (update: (d: SuppliesDraft) => SuppliesDraft) => void;
}) {
  // prima di provare a salvare non si segnala niente
  const outcome = tried ? supplyChanges(draft, '') : null;
  const errors = outcome && !outcome.ok ? outcome.errors : {};
  const setRows = (update: (rows: SupplyDraftRow[]) => SupplyDraftRow[]) => {
    change((d) => ({ ...d, rows: update(d.rows) }));
  };
  return (
    <>
      <ul className="divide-y divide-line not-empty:mb-5">
        {draft.rows.map((r) => (
          <EditRow
            key={r.id}
            row={r}
            isNew={!draft.originals.some((s) => s.id === r.id)}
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
          setRows((rows) => [...rows, newSupply(crypto.randomUUID())]);
        }}
      >
        + Aggiungi scorta
      </Button>
    </>
  );
}

function EditRow({
  row,
  isNew,
  topics,
  errors,
  onChange,
  onRemove,
}: {
  row: SupplyDraftRow;
  isNew: boolean;
  topics: Topic[];
  errors: FieldErrors<SupplyField> | undefined;
  onChange: (patch: Partial<SupplyDraftRow>) => void;
  onRemove: () => void;
}) {
  const text = (field: SupplyField) => ({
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
      <div className="mt-3 grid grid-cols-2 items-start gap-3 lg:grid-cols-5">
        <Field label="Confezione" inputMode="decimal" placeholder="800" {...text('pack')} />
        <Field label="Unità" placeholder="g" {...text('unit')} />
        <Field
          label="Rimasto oggi"
          inputMode="decimal"
          // vuoto vale come confezione piena
          placeholder={row.pack}
          {...text('left')}
        />
        <Field label="Consumo al giorno" inputMode="decimal" placeholder="200" {...text('daily')} />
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
