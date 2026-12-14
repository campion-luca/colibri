import { useId } from 'react';
import { fmtDuration } from '../../lib/format.ts';
import { Button, RemoveButton } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { Field, Input } from '../../ui/Field.tsx';
import { FieldError } from '../../ui/FieldError.tsx';
import {
  draftTotal,
  parseMinutes,
  removeTiming,
  timingChanges,
  usableRows,
  type SetDraftRow,
  type SetErrors,
  type TimingDraftRow,
  type TimingErrors,
  type TimingsDraft,
} from './logic.ts';

/** Tempi in modifica: le misure da una parte, le combinazioni che le sommano dall'altra. */
export function EditView({
  draft,
  tried,
  change,
}: {
  draft: TimingsDraft;
  tried: boolean;
  change: (update: (d: TimingsDraft) => TimingsDraft) => void;
}) {
  // prima di provare a salvare non si segnala niente
  const outcome = tried ? timingChanges(draft, '') : null;
  const errors = outcome && !outcome.ok ? outcome : null;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card title="Misure">
        <ul className="grid gap-2 not-empty:mb-3">
          {draft.timingRows.map((r) => (
            <TimingRow
              key={r.id}
              row={r}
              isNew={!draft.timings.some((t) => t.id === r.id)}
              errors={errors?.timingErrors[r.id]}
              onChange={(patch) => {
                change((d) => ({
                  ...d,
                  timingRows: d.timingRows.map((x) => (x.id === r.id ? { ...x, ...patch } : x)),
                }));
              }}
              onRemove={() => {
                change((d) => removeTiming(d, r.id));
              }}
            />
          ))}
        </ul>
        <Button
          look="line"
          className="w-full"
          onClick={() => {
            const row = { id: crypto.randomUUID(), name: '', minutes: '' };
            change((d) => ({ ...d, timingRows: [...d.timingRows, row] }));
          }}
        >
          + Aggiungi misura
        </Button>
      </Card>
      <Card title="Combinazioni">
        <ul className="divide-y divide-line not-empty:mb-5">
          {draft.setRows.map((r) => (
            <SetRow
              key={r.id}
              row={r}
              isNew={!draft.sets.some((s) => s.id === r.id)}
              timings={usableRows(draft)}
              total={draftTotal(draft, r)}
              errors={errors?.setErrors[r.id]}
              onChange={(patch) => {
                change((d) => ({
                  ...d,
                  setRows: d.setRows.map((x) => (x.id === r.id ? { ...x, ...patch } : x)),
                }));
              }}
              onRemove={() => {
                change((d) => ({ ...d, setRows: d.setRows.filter((x) => x.id !== r.id) }));
              }}
            />
          ))}
        </ul>
        <Button
          look="line"
          className="w-full"
          onClick={() => {
            const row = { id: crypto.randomUUID(), name: '', timingIds: [] };
            change((d) => ({ ...d, setRows: [...d.setRows, row] }));
          }}
        >
          + Aggiungi combinazione
        </Button>
      </Card>
    </div>
  );
}

function TimingRow({
  row,
  isNew,
  errors,
  onChange,
  onRemove,
}: {
  row: TimingDraftRow;
  isNew: boolean;
  errors: TimingErrors | undefined;
  onChange: (patch: Partial<TimingDraftRow>) => void;
  onRemove: () => void;
}) {
  return (
    <li>
      <div className="flex items-center gap-2">
        <Input
          aria-label="Nome"
          placeholder="Nome"
          autoComplete="off"
          // si arriva qui dal pulsante "Aggiungi": si scrive subito
          autoFocus={isNew}
          aria-invalid={errors?.name ? true : undefined}
          value={row.name}
          onChange={(e) => {
            onChange({ name: e.target.value });
          }}
        />
        <div className="relative w-24 flex-none">
          <Input
            aria-label={`Minuti${row.name ? ` di ${row.name}` : ''}`}
            placeholder="0"
            inputMode="numeric"
            autoComplete="off"
            className="pr-12 text-right num"
            aria-invalid={errors?.minutes ? true : undefined}
            value={row.minutes}
            onChange={(e) => {
              onChange({ minutes: e.target.value });
            }}
          />
          <span aria-hidden="true" className="absolute top-2.5 right-3 text-ink-2">
            min
          </span>
        </div>
        <RemoveButton label={`Elimina ${row.name || 'riga'}`} onClick={onRemove} />
      </div>
      <FieldError>{errors && Object.values(errors).join(' ')}</FieldError>
    </li>
  );
}

function SetRow({
  row,
  isNew,
  timings,
  total,
  errors,
  onChange,
  onRemove,
}: {
  row: SetDraftRow;
  isNew: boolean;
  /** misure tra cui scegliere, anche quelle non ancora salvate */
  timings: TimingDraftRow[];
  total: number;
  errors: SetErrors | undefined;
  onChange: (patch: Partial<SetDraftRow>) => void;
  onRemove: () => void;
}) {
  const id = useId();
  return (
    <li className="py-5 first:pt-0">
      <div className="flex items-start gap-2">
        <Field
          label="Nome"
          className="grow"
          autoComplete="off"
          autoFocus={isNew}
          value={row.name}
          error={errors?.name}
          onChange={(e) => {
            onChange({ name: e.target.value });
          }}
        />
        <div className="pt-6.5">
          <RemoveButton label={`Elimina ${row.name || 'riga'}`} onClick={onRemove} />
        </div>
      </div>
      <fieldset className="mt-3 min-w-0" aria-describedby={errors?.timings ? id : undefined}>
        <legend className="text-sm text-ink-2">Misure da sommare</legend>
        {timings.length ? (
          timings.map((t, i) => (
            <label key={t.id} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5">
              <input
                type="checkbox"
                className="size-5 flex-none cursor-pointer accent-ink"
                // il primo: ci si torna se non se n'è scelta nessuna
                aria-invalid={errors?.timings && i === 0 ? true : undefined}
                checked={row.timingIds.includes(t.id)}
                onChange={(e) => {
                  onChange({
                    timingIds: e.target.checked
                      ? [...row.timingIds, t.id]
                      : row.timingIds.filter((x) => x !== t.id),
                  });
                }}
              />
              <span className="min-w-0 grow wrap-anywhere">{t.name.trim() || 'Senza nome'}</span>
              <span className="flex-none text-ink-2 num">{parseMinutes(t.minutes) ?? 0} min</span>
            </label>
          ))
        ) : (
          <p className="py-1.5 text-ink-2">Prima aggiungi almeno una misura.</p>
        )}
        <FieldError id={id}>{errors?.timings}</FieldError>
      </fieldset>
      <p className="mt-1 flex justify-between gap-4 border-t border-line pt-2.5 font-medium num">
        Totale <span>{fmtDuration(total)}</span>
      </p>
    </li>
  );
}
