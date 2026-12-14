import { saveTimings as sendTimings } from '../../data/remote.ts';
import { saveTables, useData, useTable } from '../../data/store.ts';
import { timingChanges, type Timing, type TimingSet, type TimingsDraft } from './logic.ts';

/** Tutte le misure. `null` finché non sono state caricate la prima volta. */
export const useTimings = (): Timing[] | null => useTable('timings');

/** Tutte le combinazioni, ognuna con le sue misure. `null` finché non sono state caricate. */
export const useTimingSets = (): TimingSet[] | null =>
  useTable('timing_sets') as TimingSet[] | null;

/** Scrive misure e combinazioni in un colpo. Restituisce false se ci sono campi da correggere. */
export async function saveTimings(draft: TimingsDraft): Promise<boolean> {
  const r = timingChanges(draft, useData.getState().userId ?? '');
  if (!r.ok) return false;
  const { timings, sets } = r;
  await saveTables(
    [
      { table: 'timings', rows: timings.upserts, deleted: timings.deleted },
      { table: 'timing_sets', rows: sets.upserts, deleted: sets.deleted },
    ],
    () =>
      sendTimings({
        p_timings: timings.upserts,
        p_sets: sets.upserts.map(({ id, name, position, timing_set_items }) => ({
          id,
          name,
          position,
          timing_ids: timing_set_items.map((i) => i.timing_id),
        })),
        p_deleted_timings: timings.deleted,
        p_deleted_sets: sets.deleted,
      }),
  );
  return true;
}
