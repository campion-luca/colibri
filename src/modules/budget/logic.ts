import type { Tables } from '../../data/database.types.ts';
import { addMonths, type Month } from '../../lib/date.ts';
import { euroInput, parseEuro } from '../../lib/format.ts';

export type Kind = 'income' | 'fixed' | 'variable';
export type Entry = Omit<Tables<'budget_entries'>, 'kind'> & { kind: Kind };

export const KINDS: readonly { id: Kind; label: string; add: string; empty: string }[] = [
  {
    id: 'income',
    label: 'Entrate',
    add: 'Aggiungi entrata',
    empty: 'Nessuna entrata in questo mese.',
  },
  { id: 'fixed', label: 'Spese fisse', add: 'Aggiungi spesa fissa', empty: 'Nessuna spesa fissa.' },
  {
    id: 'variable',
    label: 'Spese variabili',
    add: 'Aggiungi spesa variabile',
    empty: 'Nessuna spesa variabile in questo mese.',
  },
];

/* Nel database un mese è il suo giorno 1. */
const toDay = (m: Month): string => `${m}-01`;
const toMonth = (day: string): Month => day.slice(0, 7);

/** Voci valide in un mese: entrate e variabili di quel mese, fisse attive in quel mese. */
export const entriesIn = (entries: readonly Entry[], month: Month): Entry[] =>
  entries
    .filter(
      (e) =>
        toMonth(e.first_month) <= month &&
        (e.last_month === null || toMonth(e.last_month) >= month),
    )
    .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, 'it'));

export interface Totals {
  income: number;
  fixed: number;
  variable: number;
  /** fisse + variabili */
  out: number;
  /** entrate - uscite */
  available: number;
}

const cents = (n: number): number => Math.round(n * 100);

export function totals(entries: readonly Entry[], month: Month): Totals {
  const sum = { income: 0, fixed: 0, variable: 0 };
  // in centesimi: così i decimali non si sporcano sommando
  for (const e of entriesIn(entries, month)) sum[e.kind] += cents(e.amount);
  const out = sum.fixed + sum.variable;
  return {
    income: sum.income / 100,
    fixed: sum.fixed / 100,
    variable: sum.variable / 100,
    out: out / 100,
    available: (sum.income - out) / 100,
  };
}

/** Disponibile meno quello che resta da comprare. */
export const afterShopping = (available: number, shopping: number): number =>
  (cents(available) - cents(shopping)) / 100;

/* ---------- modalità Modifica ---------- */

export interface DraftRow {
  id: string;
  /** id della nuova versione, se cambiando una fissa si chiude quella vecchia */
  nextId: string;
  kind: Kind;
  name: string;
  amount: string;
}

/** Il mese in modifica: le voci com'erano e le righe com'è ora. */
export interface BudgetDraft {
  month: Month;
  originals: Entry[];
  rows: DraftRow[];
}

export const startDraft = (
  entries: readonly Entry[],
  month: Month,
  newId: () => string,
): BudgetDraft => {
  const originals = entriesIn(entries, month);
  return {
    month,
    originals,
    rows: originals.map((e) => ({
      id: e.id,
      nextId: newId(),
      kind: e.kind,
      name: e.name,
      amount: euroInput(e.amount),
    })),
  };
};

export const newRow = (kind: Kind, newId: () => string): DraftRow => ({
  id: newId(),
  nextId: newId(),
  kind,
  name: '',
  amount: '',
});

export type RowErrors = Partial<Record<'name' | 'amount', string>>;

export type Outcome =
  | { ok: true; upserts: Entry[]; deleted: string[] }
  | { ok: false; errors: Record<string, RowErrors> };

/**
 * Cosa scrivere per salvare la bozza: solo le voci cambiate. Cambiare o togliere una fissa
 * vale dal mese in modifica in poi: se esisteva già prima, la vecchia versione si chiude al
 * mese precedente. Le righe nuove lasciate vuote si ignorano.
 */
export function budgetChanges(draft: BudgetDraft, userId: string): Outcome {
  const { month, originals, rows } = draft;
  const errors: Record<string, RowErrors> = {};
  const upserts: Entry[] = [];
  const deleted: string[] = [];
  const closed = (e: Entry): Entry => ({ ...e, last_month: toDay(addMonths(month, -1)) });
  const startedBefore = (e: Entry) => toMonth(e.first_month) < month;
  let position = Math.max(-1, ...originals.map((e) => e.position));

  for (const r of rows) {
    const original = originals.find((e) => e.id === r.id);
    const name = r.name.trim();
    if (!original && !name && !r.amount.trim()) continue;
    const amount = parseEuro(r.amount);
    const e: RowErrors = {};
    if (!name) e.name = 'Scrivi il nome.';
    else if (name.length > 200) e.name = 'Al massimo 200 caratteri.';
    if (amount === null) e.amount = 'Scrivi un importo, per esempio 25.';
    if (Object.keys(e).length || amount === null) {
      errors[r.id] = e;
      continue;
    }
    if (!original) {
      upserts.push({
        id: r.id,
        user_id: userId,
        kind: r.kind,
        name,
        amount,
        first_month: toDay(month),
        last_month: r.kind === 'fixed' ? null : toDay(month),
        position: ++position,
      });
    } else if (original.name !== name || original.amount !== amount) {
      if (startedBefore(original)) {
        upserts.push(closed(original), {
          ...original,
          id: r.nextId,
          name,
          amount,
          first_month: toDay(month),
        });
      } else {
        upserts.push({ ...original, name, amount });
      }
    }
  }
  for (const e of originals) {
    if (rows.some((r) => r.id === e.id)) continue;
    if (startedBefore(e)) upserts.push(closed(e));
    else deleted.push(e.id);
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, upserts, deleted };
}
