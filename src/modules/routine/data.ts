import { change, saveTable, useData, useTable } from '../../data/store.ts';
import { getNow } from '../../lib/now.ts';
import { routineChanges, type Routine, type RoutinesDraft } from './logic.ts';

/** Tutte le routine. `null` finché non sono state caricate la prima volta. */
export const useRoutines = (): Routine[] | null => useTable('routines');

/** "Fatto": l'ultima volta è oggi, e la prossima si sposta. Salva subito. */
export function markDone(id: string): void {
  change({ type: 'update', table: 'routines', rowId: id, patch: { last_done: getNow().day } });
}

/** Scrive la bozza in un colpo. Restituisce false se ci sono campi da correggere. */
export async function saveRoutines(draft: RoutinesDraft): Promise<boolean> {
  const r = routineChanges(draft, useData.getState().userId ?? '');
  if (!r.ok) return false;
  await saveTable('routines', 'save_routines', r.upserts, r.deleted);
  return true;
}
