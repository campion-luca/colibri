import { change, saveTable, useData, useTable } from '../../data/store.ts';
import { getNow } from '../../lib/now.ts';
import { supplyChanges, type SuppliesDraft, type Supply } from './logic.ts';

/** Tutte le scorte. `null` finché non sono state caricate la prima volta. */
export const useSupplies = (): Supply[] | null => useTable('supplies');

/** "Ricomprato": confezione piena da oggi. Salva subito. */
export function restock({ id, pack_size }: Supply): void {
  change({
    type: 'update',
    table: 'supplies',
    rowId: id,
    patch: { left_qty: pack_size, left_on: getNow().day },
  });
}

/** Scrive la bozza in un colpo. Restituisce false se ci sono campi da correggere. */
export async function saveSupplies(draft: SuppliesDraft): Promise<boolean> {
  const r = supplyChanges(draft, useData.getState().userId ?? '');
  if (!r.ok) return false;
  await saveTable('supplies', 'save_supplies', r.upserts, r.deleted);
  return true;
}
