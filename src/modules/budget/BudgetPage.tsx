import { useState } from 'react';
import { monthOf, type Month } from '../../lib/date.ts';
import { useEdit } from '../../lib/edit.ts';
import { fmtEuro, fmtMonth } from '../../lib/format.ts';
import { useNow } from '../../lib/now.ts';
import { Button, RemoveButton } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { EditActions } from '../../ui/EditActions.tsx';
import { Input } from '../../ui/Field.tsx';
import { FieldError } from '../../ui/FieldError.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { MonthNav } from '../../ui/MonthNav.tsx';
import { Page } from '../../ui/Page.tsx';
import { useTodos } from '../todo/data.ts';
import { shoppingTotal } from '../todo/logic.ts';
import { saveBudget, useEntries } from './data.ts';
import {
  KINDS,
  afterShopping,
  budgetChanges,
  entriesIn,
  newRow,
  startDraft,
  totals,
  type BudgetDraft,
  type DraftRow,
  type Entry,
  type RowErrors,
} from './logic.ts';
import { Amounts, Available } from './Summary.tsx';

const newId = () => crypto.randomUUID();

export function BudgetPage() {
  const entries = useEntries();
  const current = monthOf(useNow().day);
  // null = il mese corrente, anche se l'app resta aperta a cavallo di due mesi
  const [picked, setPicked] = useState<Month | null>(null);
  const edit = useEdit<BudgetDraft>();
  const month = edit.draft?.month ?? picked ?? current;

  return (
    <Page
      title="Budget"
      actions={
        <EditActions
          edit={edit}
          start={entries && (() => startDraft(entries, month, newId))}
          write={saveBudget}
        />
      }
    >
      <MonthNav
        month={month}
        onChange={
          edit.draft
            ? undefined
            : (m) => {
                setPicked(m === current ? null : m);
              }
        }
      />
      {!entries ? (
        <Card>
          <Loading />
        </Card>
      ) : edit.draft ? (
        <EditView draft={edit.draft} tried={edit.tried} change={edit.change} />
      ) : (
        <ReadView entries={entries} month={month} isCurrent={month === current} />
      )}
    </Page>
  );
}

function ReadView({
  entries,
  month,
  isCurrent,
}: {
  entries: Entry[];
  month: Month;
  isCurrent: boolean;
}) {
  const todos = useTodos();
  const t = totals(entries, month);
  const rows = entriesIn(entries, month);
  const summary = [
    { label: 'Entrate', amount: t.income },
    { label: 'Uscite', amount: t.out },
  ];
  // la lista della spesa è quella di adesso: negli altri mesi non c'entra
  if (isCurrent && todos) {
    summary.push({
      label: 'Disponibile dopo gli acquisti in lista',
      amount: afterShopping(t.available, shoppingTotal(todos)),
    });
  }
  return (
    <>
      <Card>
        <div className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
          <Available totals={t} />
          <Amounts rows={summary} />
        </div>
      </Card>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {KINDS.map((k) => {
          const mine = rows.filter((e) => e.kind === k.id);
          return (
            <Card
              key={k.id}
              title={k.label}
              action={<span className="whitespace-nowrap text-ink-2 num">{fmtEuro(t[k.id])}</span>}
            >
              {mine.length ? (
                <ul className="divide-y divide-line num">
                  {mine.map((e) => (
                    <li key={e.id} className="flex justify-between gap-4 py-2.5">
                      <span className="min-w-0 wrap-anywhere">{e.name}</span>
                      <span className="whitespace-nowrap">{fmtEuro(e.amount)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-ink-2">{k.empty}</p>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}

function EditView({
  draft,
  tried,
  change,
}: {
  draft: BudgetDraft;
  tried: boolean;
  change: (update: (d: BudgetDraft) => BudgetDraft) => void;
}) {
  // prima di provare a salvare non si segnala niente
  const outcome = tried ? budgetChanges(draft, '') : null;
  const errors = outcome && !outcome.ok ? outcome.errors : {};
  const setRows = (update: (rows: DraftRow[]) => DraftRow[]) => {
    change((d) => ({ ...d, rows: update(d.rows) }));
  };
  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      {KINDS.map((k) => (
        <Card key={k.id} title={k.label}>
          {k.id === 'fixed' && (
            <p className="mb-3 text-sm text-ink-2">
              Le modifiche valgono da {fmtMonth(draft.month).toLowerCase()} in poi. I mesi prima
              restano come sono.
            </p>
          )}
          <ul className="grid gap-2 not-empty:mb-3">
            {draft.rows
              .filter((r) => r.kind === k.id)
              .map((r) => (
                <EditRow
                  key={r.id}
                  row={r}
                  isNew={!draft.originals.some((e) => e.id === r.id)}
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
              setRows((rows) => [...rows, newRow(k.id, newId)]);
            }}
          >
            + {k.add}
          </Button>
        </Card>
      ))}
    </div>
  );
}

function EditRow({
  row,
  isNew,
  errors,
  onChange,
  onRemove,
}: {
  row: DraftRow;
  isNew: boolean;
  errors: RowErrors | undefined;
  onChange: (patch: Partial<Pick<DraftRow, 'name' | 'amount'>>) => void;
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
        <div className="relative w-28 flex-none">
          <Input
            aria-label={`Importo in euro${row.name ? ` di ${row.name}` : ''}`}
            placeholder="0"
            inputMode="decimal"
            autoComplete="off"
            className="pr-7 text-right num"
            aria-invalid={errors?.amount ? true : undefined}
            value={row.amount}
            onChange={(e) => {
              onChange({ amount: e.target.value });
            }}
          />
          <span aria-hidden="true" className="absolute top-2.5 right-3 text-ink-2">
            €
          </span>
        </div>
        <RemoveButton label={`Elimina ${row.name || 'riga'}`} onClick={onRemove} />
      </div>
      <FieldError>{errors && Object.values(errors).join(' ')}</FieldError>
    </li>
  );
}
