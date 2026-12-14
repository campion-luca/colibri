import type { Tables } from '../../data/database.types.ts';
import { addDays, diffDays, type Day } from '../../lib/date.ts';
import { draftOutcome, nameError, type FieldErrors, type Outcome } from '../../lib/draft.ts';
import { numberInput, parseNumber } from '../../lib/format.ts';
import { topicOf, type Topic } from '../../topics/logic.ts';

export type Supply = Tables<'supplies'>;

/* I conti si fanno in millesimi interi: 0,3 diviso 0,1 deve dare 3, non 2,9999. */
const milli = (n: number): number => Math.round(n * 1000);

/** Oltre cento anni: come se non finisse. */
const FOREVER = 36_500;

type Stock = Pick<Supply, 'left_qty' | 'left_on' | 'daily_use'>;

/** Quanto resta in un giorno: cala da solo, mai sotto zero. */
export const leftOn = (s: Stock, day: Day): number =>
  Math.max(0, milli(s.left_qty) - milli(s.daily_use) * Math.max(0, diffDays(s.left_on, day))) /
  1000;

/**
 * Giorno in cui finisce: il primo in cui non basta più per il consumo di quel giorno.
 * 800 g a 200 g al giorno durano 4 giorni, e finiscono il quarto giorno dopo l'acquisto.
 * `null` = non si consuma (o quasi), quindi non finisce.
 */
export function endsOn(s: Stock): Day | null {
  if (milli(s.daily_use) === 0) return null;
  const days = Math.floor(milli(s.left_qty) / milli(s.daily_use));
  return days > FOREVER ? null : addDays(s.left_on, days);
}

/** Giorni che mancano alla fine (zero o negativo se è già finita). */
export function daysLeft(s: Stock, today: Day): number | null {
  const end = endsOn(s);
  return end === null ? null : diffDays(today, end);
}

/** Prima quelle che finiscono prima. */
export const sortSupplies = (supplies: readonly Supply[]): Supply[] =>
  [...supplies].sort(
    (a, b) =>
      (endsOn(a) ?? '9999').localeCompare(endsOn(b) ?? '9999') ||
      a.name.localeCompare(b.name, 'it'),
  );

/** La confezione è piena da oggi: "Ricomprato" non cambierebbe niente. */
export const isFresh = (s: Supply, today: Day): boolean =>
  s.left_on === today && s.left_qty === s.pack_size;

/* ---------- modalità Modifica ---------- */

export interface SupplyDraftRow {
  id: string;
  name: string;
  pack: string;
  unit: string;
  left: string;
  daily: string;
  topicId: string | null;
}
export interface SuppliesDraft {
  /** giorno a cui si riferisce il "rimasto" scritto nei campi */
  today: Day;
  originals: Supply[];
  rows: SupplyDraftRow[];
}

const toRow = (s: Supply, today: Day): Omit<SupplyDraftRow, 'topicId'> => ({
  id: s.id,
  name: s.name,
  pack: numberInput(s.pack_size),
  unit: s.unit,
  left: numberInput(leftOn(s, today)),
  daily: numberInput(s.daily_use),
});

export const startSupplies = (
  supplies: readonly Supply[],
  topics: readonly Topic[],
  today: Day,
): SuppliesDraft => {
  const originals = sortSupplies(supplies);
  return {
    today,
    originals,
    rows: originals.map((s) => ({
      ...toRow(s, today),
      // un argomento appena eliminato non si può più salvare
      topicId: topicOf(topics, s.topic_id)?.id ?? null,
    })),
  };
};

export const newSupply = (id: string): SupplyDraftRow => ({
  id,
  name: '',
  pack: '',
  unit: 'g',
  left: '',
  daily: '',
  topicId: null,
});

export type SupplyField = 'name' | 'pack' | 'unit' | 'left' | 'daily';

/**
 * Cosa scrivere. Se cambia il consumo (o il rimasto), si riparte da oggi: quello già
 * consumato prima resta consumato al ritmo di prima. "Rimasto" vuoto = confezione piena.
 */
export function supplyChanges(
  { today, originals, rows }: SuppliesDraft,
  userId: string,
): Outcome<Supply, SupplyField> {
  return draftOutcome(originals, rows, (r, original) => {
    const name = r.name.trim();
    const unit = r.unit.trim();
    if (!original && !name && !r.pack.trim() && !r.left.trim() && !r.daily.trim()) return null;
    const pack = parseNumber(r.pack, 3);
    const left = r.left.trim() ? parseNumber(r.left, 3) : pack;
    const daily = parseNumber(r.daily, 3);

    const errors: FieldErrors<SupplyField> = {};
    const wrongName = nameError(name, 200);
    if (wrongName) errors.name = wrongName;
    if (!pack) errors.pack = 'Scrivi quanto contiene, per esempio 800.';
    if (!unit) errors.unit = 'Scrivi l’unità, per esempio g.';
    else if (unit.length > 20) errors.unit = 'Al massimo 20 caratteri.';
    if (r.left.trim() && left === null) errors.left = 'Scrivi un numero, per esempio 350.';
    if (daily === null) errors.daily = 'Scrivi un numero, per esempio 200.';
    if (Object.keys(errors).length || !pack || left === null || daily === null) return { errors };

    const before = original && toRow(original, today);
    const restart = !original || before?.left !== r.left || original.daily_use !== daily;
    const stock = restart
      ? {
          left_qty: original && before?.left === r.left ? leftOn(original, today) : left,
          left_on: today,
        }
      : { left_qty: original.left_qty, left_on: original.left_on };
    const fields = { name, pack_size: pack, unit, daily_use: daily, topic_id: r.topicId, ...stock };
    return {
      row: original ? { ...original, ...fields } : { id: r.id, user_id: userId, ...fields },
    };
  });
}
