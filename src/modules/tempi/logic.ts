import type { Tables } from '../../data/database.types.ts';
import { draftOutcome, nameError, type FieldErrors } from '../../lib/draft.ts';

/** Misura singola: "Uscire con la macchina", 12 minuti. */
export type Timing = Tables<'timings'>;

/** Combinazione con un nome: somma le misure scelte. */
export type TimingSet = Tables<'timing_sets'> & { timing_set_items: { timing_id: string }[] };

export const byPosition = (
  a: { position: number; name: string },
  b: { position: number; name: string },
): number => a.position - b.position || a.name.localeCompare(b.name, 'it');

/** Le misure di una combinazione, nell'ordine dell'elenco. */
export const timingsIn = (set: TimingSet, timings: readonly Timing[]): Timing[] =>
  timings.filter((t) => set.timing_set_items.some((i) => i.timing_id === t.id)).sort(byPosition);

export const totalMinutes = (timings: readonly { minutes: number }[]): number =>
  timings.reduce((sum, t) => sum + t.minutes, 0);

/* ---------- modalità Modifica ---------- */

export interface TimingDraftRow {
  id: string;
  name: string;
  minutes: string;
}
export interface SetDraftRow {
  id: string;
  name: string;
  timingIds: string[];
}
export interface TimingsDraft {
  timings: Timing[];
  sets: TimingSet[];
  timingRows: TimingDraftRow[];
  setRows: SetDraftRow[];
}

export function startTimings(timings: readonly Timing[], sets: readonly TimingSet[]): TimingsDraft {
  const sorted = [...timings].sort(byPosition);
  // solo misure che esistono, nell'ordine dell'elenco: così il confronto alla fine è esatto
  const clean = [...sets].sort(byPosition).map((s) => ({
    ...s,
    timing_set_items: timingsIn(s, sorted).map((t) => ({ timing_id: t.id })),
  }));
  return {
    timings: sorted,
    sets: clean,
    timingRows: sorted.map((t) => ({ id: t.id, name: t.name, minutes: String(t.minutes) })),
    setRows: clean.map((s) => ({
      id: s.id,
      name: s.name,
      timingIds: s.timing_set_items.map((i) => i.timing_id),
    })),
  };
}

/** Toglie una misura, anche dalle combinazioni che la usano. */
export const removeTiming = (d: TimingsDraft, id: string): TimingsDraft => ({
  ...d,
  timingRows: d.timingRows.filter((r) => r.id !== id),
  setRows: d.setRows.map((s) => ({ ...s, timingIds: s.timingIds.filter((t) => t !== id) })),
});

/** Minuti scritti a mano: un numero intero da 1 a 10.000, altrimenti `null`. */
export function parseMinutes(text: string): number | null {
  const n = /^\d{1,5}$/.test(text.trim()) ? Number(text) : 0;
  return n >= 1 && n <= 10_000 ? n : null;
}

/** Misure che si possono scegliere in una combinazione: non le righe nuove ancora vuote. */
export const usableRows = (d: TimingsDraft): TimingDraftRow[] =>
  d.timingRows.filter(
    (r) => r.name.trim() || r.minutes.trim() || d.timings.some((t) => t.id === r.id),
  );

/** Totale mentre si scrive: i minuti non ancora validi valgono zero. */
export const draftTotal = (d: TimingsDraft, set: SetDraftRow): number =>
  totalMinutes(
    usableRows(d)
      .filter((r) => set.timingIds.includes(r.id))
      .map((r) => ({ minutes: parseMinutes(r.minutes) ?? 0 })),
  );

export type TimingErrors = FieldErrors<'name' | 'minutes'>;
export type SetErrors = FieldErrors<'name' | 'timings'>;

export type TimingsOutcome =
  | {
      ok: true;
      timings: { upserts: Timing[]; deleted: string[] };
      sets: { upserts: TimingSet[]; deleted: string[] };
    }
  | {
      ok: false;
      timingErrors: Partial<Record<string, TimingErrors>>;
      setErrors: Partial<Record<string, SetErrors>>;
    };

const lastPosition = (rows: readonly { position: number }[]): number =>
  Math.max(-1, ...rows.map((r) => r.position));

export function timingChanges(d: TimingsDraft, userId: string): TimingsOutcome {
  const rows = usableRows(d);
  let position = lastPosition(d.timings);
  const timings = draftOutcome<TimingDraftRow, Timing, 'name' | 'minutes'>(
    d.timings,
    rows,
    (r, original) => {
      const name = r.name.trim();
      const minutes = parseMinutes(r.minutes);
      const errors: TimingErrors = {};
      const wrongName = nameError(name, 200);
      if (wrongName) errors.name = wrongName;
      if (minutes === null) errors.minutes = 'Scrivi i minuti, per esempio 12.';
      if (wrongName || minutes === null) return { errors };
      return {
        row: original
          ? { ...original, name, minutes }
          : { id: r.id, user_id: userId, name, minutes, position: ++position },
      };
    },
  );

  let setPosition = lastPosition(d.sets);
  const sets = draftOutcome<SetDraftRow, TimingSet, 'name' | 'timings'>(
    d.sets,
    d.setRows,
    (r, original) => {
      const name = r.name.trim();
      const items = rows
        .filter((t) => r.timingIds.includes(t.id))
        .map((t) => ({ timing_id: t.id }));
      if (!original && !name && !items.length) return null;
      const errors: SetErrors = {};
      const wrongName = nameError(name, 200);
      if (wrongName) errors.name = wrongName;
      if (!items.length) errors.timings = 'Scegli almeno una misura.';
      if (wrongName || !items.length) return { errors };
      return {
        row: original
          ? { ...original, name, timing_set_items: items }
          : {
              id: r.id,
              user_id: userId,
              name,
              position: ++setPosition,
              timing_set_items: items,
            },
      };
    },
  );

  if (timings.ok && sets.ok) return { ok: true, timings, sets };
  return {
    ok: false,
    timingErrors: timings.ok ? {} : timings.errors,
    setErrors: sets.ok ? {} : sets.errors,
  };
}
