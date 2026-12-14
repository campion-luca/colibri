import type { Database, Json, Tables } from './database.types.ts';
import type { Queued } from './queue.ts';

/*
 * Modifiche alle righe, applicate subito in locale e inviate al server appena si può.
 * Qui solo logica pura: lo stato e la rete stanno in store.ts e remote.ts.
 */

type TableName = keyof Database['public']['Tables'];

/**
 * Le tabelle che un modulo può leggere e modificare riga per riga: hanno `id` e proprietario.
 * `profiles` è a parte: una riga sola, con l'id dell'utente, che si può soltanto cambiare.
 */
export type SyncedTable =
  | {
      [T in TableName]: Tables<T> extends { id: string; user_id: string } ? T : never;
    }[TableName]
  | 'profiles';

export type Row = { id: string } & Record<string, Json | undefined>;

export type Change =
  | { type: 'insert'; table: SyncedTable; row: Row }
  | { type: 'update'; table: SyncedTable; rowId: string; patch: Record<string, Json | undefined> }
  | { type: 'delete'; table: SyncedTable; rowId: string };

/** Una modifica in attesa di essere confermata dal server. */
export type Op = Queued & Change;

/** Le righe con sopra le modifiche, in ordine. Ripetere una modifica già presente non cambia niente. */
export function applyChanges(rows: readonly Row[], changes: readonly Change[]): Row[] {
  let out = [...rows];
  for (const c of changes) {
    switch (c.type) {
      case 'insert':
        if (!out.some((r) => r.id === c.row.id)) out.push(c.row);
        break;
      case 'update':
        out = out.map((r) => (r.id === c.rowId ? { ...r, ...c.patch } : r));
        break;
      case 'delete':
        out = out.filter((r) => r.id !== c.rowId);
        break;
    }
  }
  return out;
}
