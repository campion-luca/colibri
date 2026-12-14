import type { Tables } from '../../data/database.types.ts';
import { addDays, diffDays, type Day } from '../../lib/date.ts';
import { draftOutcome, nameError, type FieldErrors, type Outcome } from '../../lib/draft.ts';
import { topicOf, type Topic } from '../../topics/logic.ts';

export type Routine = Tables<'routines'>;

/** Prossima data: ultima volta + intervallo. Mai fatta = da fare oggi. */
export const nextOn = (r: Pick<Routine, 'last_done' | 'every_days'>, today: Day): Day =>
  r.last_done ? addDays(r.last_done, r.every_days) : today;

/** Giorni di ritardo: zero se è in orario. */
export const lateBy = (r: Pick<Routine, 'last_done' | 'every_days'>, today: Day): number =>
  Math.max(0, diffDays(nextOn(r, today), today));

/**
 * Giorni in cui è prevista, da `from` a `to` compresi. Una in ritardo conta da oggi, e le
 * date dopo si contano da lì. Quelle di ogni giorno compaiono solo su oggi.
 */
export function plannedOn(r: Routine, today: Day, from: Day, to: Day): Day[] {
  const next = nextOn(r, today);
  const first = next < today ? today : next;
  if (r.every_days === 1) return first === today && today >= from && today <= to ? [today] : [];
  const skipped = Math.max(0, Math.ceil(diffDays(first, from) / r.every_days));
  const days: Day[] = [];
  for (let d = addDays(first, skipped * r.every_days); d <= to; d = addDays(d, r.every_days)) {
    days.push(d);
  }
  return days;
}

/** Prima quelle da fare prima. */
export const sortRoutines = (routines: readonly Routine[], today: Day): Routine[] =>
  [...routines].sort(
    (a, b) =>
      nextOn(a, today).localeCompare(nextOn(b, today)) || a.name.localeCompare(b.name, 'it'),
  );

/* ---------- modalità Modifica ---------- */

export interface RoutineDraftRow {
  id: string;
  name: string;
  every: string;
  /** vuoto = mai fatta */
  lastDone: string;
  topicId: string | null;
}
export interface RoutinesDraft {
  today: Day;
  originals: Routine[];
  rows: RoutineDraftRow[];
}

export const startRoutines = (
  routines: readonly Routine[],
  topics: readonly Topic[],
  today: Day,
): RoutinesDraft => {
  const originals = sortRoutines(routines, today);
  return {
    today,
    originals,
    rows: originals.map((r) => ({
      id: r.id,
      name: r.name,
      every: String(r.every_days),
      lastDone: r.last_done ?? '',
      // un argomento appena eliminato non si può più salvare
      topicId: topicOf(topics, r.topic_id)?.id ?? null,
    })),
  };
};

export const newRoutine = (id: string): RoutineDraftRow => ({
  id,
  name: '',
  every: '',
  lastDone: '',
  topicId: null,
});

export type RoutineField = 'name' | 'every' | 'lastDone';

export function routineChanges(
  { today, originals, rows }: RoutinesDraft,
  userId: string,
): Outcome<Routine, RoutineField> {
  return draftOutcome(originals, rows, (r, original) => {
    const name = r.name.trim();
    if (!original && !name && !r.every.trim() && !r.lastDone) return null;
    const every = /^\d{1,4}$/.test(r.every.trim()) ? Number(r.every) : 0;

    const errors: FieldErrors<RoutineField> = {};
    const wrongName = nameError(name, 500);
    if (wrongName) errors.name = wrongName;
    if (every < 1 || every > 3650) errors.every = 'Scrivi i giorni, per esempio 7.';
    if (r.lastDone > today) errors.lastDone = 'Non può essere nel futuro.';
    else if (r.lastDone && r.lastDone < '2000') errors.lastDone = 'Controlla l’anno.';
    if (Object.keys(errors).length) return { errors };

    const fields = {
      name,
      every_days: every,
      last_done: r.lastDone || null,
      topic_id: r.topicId,
    };
    return {
      row: original ? { ...original, ...fields } : { id: r.id, user_id: userId, ...fields },
    };
  });
}
