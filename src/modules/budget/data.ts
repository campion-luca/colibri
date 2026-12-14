import type { Row } from '../../data/ops.ts';
import { saveTable, useData, useTable } from '../../data/store.ts';
import { budgetChanges, type BudgetDraft, type Entry } from './logic.ts';

/** Tutte le voci, di ogni mese. `null` finché non sono state caricate la prima volta. */
export const useEntries = (): Entry[] | null => useTable('budget_entries') as Entry[] | null;

/** Scrive la bozza in un colpo. Restituisce false se ci sono campi da correggere. */
export async function saveBudget(draft: BudgetDraft): Promise<boolean> {
  const r = budgetChanges(draft, useData.getState().userId ?? '');
  if (!r.ok) return false;
  await saveTable('budget_entries', 'save_budget', r.upserts satisfies Row[], r.deleted);
  return true;
}
