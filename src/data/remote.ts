import { sb } from './client.ts';
import type { Database, Json, Tables, TablesInsert, TablesUpdate } from './database.types.ts';
import type { Op, Row, SyncedTable } from './ops.ts';
import { toSyncError } from './queue.ts';

/* Letture e scritture su Supabase. La RLS limita tutto alle righe di chi è entrato. */

/** Supabase restituisce al massimo 1000 righe per richiesta. */
const PAGE = 1000;

/*
 * Il tipo della tabella si sa solo a programma avviato, mentre il client vuole il nome
 * esatto: per i tipi si fa finta che sia sempre `todos`, e si riportano a Row all'uscita.
 */
const from = (table: SyncedTable) => sb().from(table as 'todos');

function check(res: { error: { message: string; code?: string } | null; status: number }): void {
  if (res.error) throw toSyncError(res.error, res.status);
}

/** Cosa leggere quando non serve la riga così com'è. */
const COLUMNS: Partial<Record<SyncedTable, string>> = {
  // solo le impostazioni: le altre colonne sono della vecchia app
  profiles: 'id, hide_done_after_days',
  // di una combinazione di tempi anche le sue misure
  timing_sets: '*, timing_set_items(timing_id)',
};

/** Tutte le righe di una tabella. */
export async function fetchRows(table: SyncedTable): Promise<Row[]> {
  const rows: Tables<'todos'>[] = [];
  for (;;) {
    const res = await from(table)
      .select((COLUMNS[table] ?? '*') as '*')
      .order('id')
      .range(rows.length, rows.length + PAGE - 1);
    check(res);
    const page = res.data ?? [];
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

/** Invia una modifica. Ripeterla è sicuro: un inserimento già arrivato non fa niente. */
export async function sendOp(op: Op): Promise<void> {
  switch (op.type) {
    case 'insert':
      check(
        await from(op.table).upsert(op.row as unknown as TablesInsert<'todos'>, {
          ignoreDuplicates: true,
        }),
      );
      return;
    case 'update':
      check(
        await from(op.table)
          .update(op.patch as TablesUpdate<'todos'>)
          .eq('id', op.rowId),
      );
      return;
    case 'delete':
      check(await from(op.table).delete().eq('id', op.rowId));
      return;
  }
}

/** Funzioni del database che salvano una pagina intera: o tutto, o niente. */
export type SaveFunction = 'save_topics' | 'save_budget' | 'save_supplies' | 'save_routines';

/** Con una rete ferma meglio dirlo che lasciare "Salvo…" per minuti. */
const SAVE_TIMEOUT_MS = 15_000;

/** Salva righe nuove o cambiate e toglie quelle eliminate. Ripeterlo è sicuro. */
export async function saveRows(fn: SaveFunction, rows: Row[], deleted: string[]): Promise<void> {
  check(
    await sb()
      .rpc(fn, { p_rows: rows as Json, p_deleted: deleted })
      .abortSignal(AbortSignal.timeout(SAVE_TIMEOUT_MS)),
  );
}

/** Salva misure e combinazioni di Tempi insieme. Ripeterlo è sicuro. */
export async function saveTimings(
  args: Database['public']['Functions']['save_timings']['Args'],
): Promise<void> {
  check(await sb().rpc('save_timings', args).abortSignal(AbortSignal.timeout(SAVE_TIMEOUT_MS)));
}
