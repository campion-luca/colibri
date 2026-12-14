import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SYNC_ENABLED } from './client.ts';
import type { Tables } from './database.types.ts';
import { applyChanges, type Change, type Op, type Row, type SyncedTable } from './ops.ts';
import { flushQueue } from './queue.ts';
import { fetchRows, saveRows, sendOp, type SaveFunction } from './remote.ts';

/*
 * Dati dell'app: una copia locale di ogni tabella e la coda delle modifiche.
 * - Aprendo l'app si vede subito la copia locale, poi arriva quella del server.
 * - Ogni modifica si applica subito e finisce in coda: senza rete aspetta, anche se si
 *   chiude l'app, e parte al ritorno della connessione.
 * - Tornando sull'app si ricarica dal server, con sopra quello che è ancora in coda.
 * Un modulo legge con `useTable` e scrive con `change`: non c'è altro da registrare.
 * "Salva" della modalità Modifica usa invece `saveTable`, che richiede la rete.
 */

interface DataState {
  /** proprietario della copia locale */
  userId: string | null;
  rows: Partial<Record<SyncedTable, Row[]>>;
  outbox: Op[];
  /** l'ultimo invio non è riuscito: si riprova da soli */
  waiting: boolean;
  /** l'ultimo caricamento non è riuscito */
  loadFailed: boolean;
  /** il server ha rifiutato delle modifiche, che sono state scartate */
  rejected: boolean;
}

const EMPTY: DataState = {
  userId: null,
  rows: {},
  outbox: [],
  waiting: false,
  loadFailed: false,
  rejected: false,
};

export const useData = create<DataState>()(
  persist(() => EMPTY, {
    name: 'lucaos-data',
    version: 1,
    storage: createJSONStorage(() => localStorage),
    partialize: ({ userId, rows, outbox }) => ({ userId, rows, outbox }),
  }),
);

const RETRY_MS = 30_000;
const NO_ROWS: Row[] = [];

/** utente con sessione valida; finché è null non si parla con il server */
let activeUser: string | null = null;
/** tabelle aperte da quando è partita l'app */
const watched = new Set<SyncedTable>();
/** cresce a ogni modifica fatta o confermata: serve a riconoscere le risposte già vecchie */
let changeCount = 0;
let flushing: Promise<void> | null = null;

/** Legge una tabella e la tiene aggiornata. `null` = mai caricata su questo dispositivo. */
export function useTable<T extends SyncedTable>(table: T): Tables<T>[] | null {
  const rows = useData((s) => s.rows[table]);
  useEffect(() => {
    if (watched.has(table)) return;
    watched.add(table);
    void load(table);
  }, [table]);
  // senza Supabase (solo sviluppo) si lavora sulla copia locale, che parte vuota
  return (rows ?? (SYNC_ENABLED ? null : NO_ROWS)) as unknown as Tables<T>[] | null;
}

/** Applica una modifica e la mette in coda per il server. */
export function change(c: Change): void {
  changeCount++;
  useData.setState((s) => ({
    rows: { ...s.rows, [c.table]: applyChanges(s.rows[c.table] ?? [], [c]) },
    outbox: SYNC_ENABLED ? [...s.outbox, { ...c, id: crypto.randomUUID(), attempts: 0 }] : [],
  }));
  void flush();
}

/** Le righe nuove o cambiate di una tabella e gli id di quelle eliminate. */
export interface TableSave {
  table: SyncedTable;
  rows: Row[];
  deleted: string[];
}

/**
 * Salva in un colpo le modifiche di una o più tabelle: `send` le manda al server.
 * Non passa dalla coda: se non riesce lancia un errore, e in locale non cambia niente.
 */
export async function saveTables(saves: TableSave[], send: () => Promise<void>): Promise<void> {
  if (saves.every((x) => !x.rows.length && !x.deleted.length)) return;
  if (SYNC_ENABLED) {
    // prima le modifiche già in coda, così restano in ordine
    await flush();
    await send();
  }
  changeCount++;
  useData.setState((s) => {
    const next = { ...s.rows };
    for (const { table, rows, deleted } of saves) {
      const touched = new Set([...deleted, ...rows.map((r) => r.id)]);
      next[table] = [...(next[table] ?? []).filter((r) => !touched.has(r.id)), ...rows];
    }
    return { rows: next };
  });
}

/** Come sopra, per una tabella sola. */
export const saveTable = (
  table: SyncedTable,
  fn: SaveFunction,
  rows: Row[],
  deleted: string[],
): Promise<void> => saveTables([{ table, rows, deleted }], () => saveRows(fn, rows, deleted));

export const dismissRejected = (): void => {
  useData.setState({ rejected: false });
};

/** Rilegge una tabella dal server. Restituisce false se non ci riesce. */
async function load(table: SyncedTable): Promise<boolean> {
  const uid = activeUser;
  if (!uid) return true;
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const before = changeCount;
      const fresh = await fetchRows(table);
      if (activeUser !== uid) return true;
      // modifiche arrivate nel frattempo: la risposta può essere già vecchia, si rilegge
      if (changeCount !== before) continue;
      useData.setState((s) => ({
        rows: {
          ...s.rows,
          [table]: applyChanges(
            fresh,
            s.outbox.filter((o) => o.table === table),
          ),
        },
      }));
      return true;
    }
    return true;
  } catch (e) {
    console.warn('[dati]', e);
    useData.setState({ loadFailed: true });
    return false;
  }
}

let refreshing: Promise<void> | null = null;

/** Invia la coda, poi rilegge le tabelle aperte. */
export function refresh(): Promise<void> {
  refreshing ??= (async () => {
    await flush();
    const ok = await Promise.all([...watched].map(load));
    if (ok.every(Boolean)) useData.setState({ loadFailed: false });
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Invia la coda in ordine. Non lancia mai: se non riesce, si riprova più tardi. */
function flush(): Promise<void> {
  if (!activeUser || !useData.getState().outbox.length) return Promise.resolve();
  flushing ??= doFlush().finally(() => {
    flushing = null;
    // una modifica arrivata proprio mentre si chiudeva
    const { outbox, waiting } = useData.getState();
    if (outbox.length && !waiting) void flush();
  });
  return flushing;
}

async function doFlush(): Promise<void> {
  const uid = activeUser;
  const r = await flushQueue<Op>(
    {
      // se nel frattempo si è usciti, la coda resta ferma
      head: () => (activeUser === uid ? useData.getState().outbox[0] : undefined),
      remove: (id) => {
        changeCount++;
        useData.setState((s) => ({ outbox: s.outbox.filter((o) => o.id !== id) }));
      },
      bump: (id) => {
        const n = (useData.getState().outbox.find((o) => o.id === id)?.attempts ?? 0) + 1;
        useData.setState((s) => ({
          outbox: s.outbox.map((o) => (o.id === id ? { ...o, attempts: n } : o)),
        }));
        return n;
      },
    },
    sendOp,
  );
  useData.setState({ waiting: r.status !== 'done' });
  if (r.dropped.length) {
    console.warn('[dati] modifiche rifiutate', r.dropped);
    useData.setState({ rejected: true });
    // si torna a quello che c'è davvero sul server
    await Promise.all([...new Set(r.dropped.map((o) => o.table))].map(load));
  }
}

const onBack = () => {
  if (document.visibilityState !== 'visible') return;
  // la coda parte subito, anche se un caricamento senza rete è ancora in corso
  void flush();
  void refresh();
};
const onRetry = () => {
  const { waiting, loadFailed } = useData.getState();
  if (waiting || loadFailed) void refresh();
};
let retryTimer: number | undefined;

/** Da chiamare con una sessione valida. */
export function startSync(uid: string): void {
  stopSync();
  // la copia locale di un altro account non si mescola con questa
  if (useData.getState().userId !== uid) useData.setState({ ...EMPTY, userId: uid });
  activeUser = uid;
  document.addEventListener('visibilitychange', onBack);
  window.addEventListener('focus', onBack);
  window.addEventListener('online', onBack);
  retryTimer = window.setInterval(onRetry, RETRY_MS);
  void refresh();
}

export function stopSync(): void {
  activeUser = null;
  document.removeEventListener('visibilitychange', onBack);
  window.removeEventListener('focus', onBack);
  window.removeEventListener('online', onBack);
  window.clearInterval(retryTimer);
}
