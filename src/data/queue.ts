/*
 * Coda delle scritture. L'interfaccia applica subito la modifica in locale; il pacchetto
 * resta in coda finché il server non lo conferma. Ripetere un invio deve essere sicuro:
 * righe scritte con upsert e id generati dal client.
 */

export interface Queued {
  id: string;
  /** tentativi falliti per errori non di rete */
  attempts: number;
}

export class SyncError extends Error {
  /** rete assente, server momentaneamente giù, sessione da rinnovare: si riprova dopo */
  readonly transient: boolean;
  constructor(message: string, transient: boolean) {
    super(message);
    this.name = 'SyncError';
    this.transient = transient;
  }
}

/** Rete assente, server giù, troppe richieste o sessione scaduta: errore temporaneo. */
export function toSyncError(error: { message: string; code?: string }, status: number): SyncError {
  const network =
    status === 0 ||
    (typeof window !== 'undefined' && !navigator.onLine) ||
    /fetch|network|load failed/i.test(error.message);
  const transient = network || status >= 500 || status === 401 || status === 408 || status === 429;
  return new SyncError(`${error.code ?? status}: ${error.message}`, transient);
}

export interface QueueAccess<T extends Queued> {
  head: () => T | undefined;
  remove: (id: string) => void;
  /** segna un tentativo fallito e restituisce quanti ne ha fatti */
  bump: (id: string) => number;
}

export interface FlushResult<T extends Queued> {
  /** done: coda vuota · offline: rete assente, si riprova · retry: errore, si riprova */
  status: 'done' | 'offline' | 'retry';
  /** pacchetti scartati dopo troppi errori non di rete */
  dropped: T[];
}

export const MAX_ATTEMPTS = 5;

/** Invia i pacchetti in ordine. Si ferma al primo errore di rete; scarta solo dopo 5 errori veri. */
export async function flushQueue<T extends Queued>(
  q: QueueAccess<T>,
  send: (b: T) => Promise<void>,
): Promise<FlushResult<T>> {
  const dropped: T[] = [];
  for (let b = q.head(); b; b = q.head()) {
    try {
      await send(b);
      q.remove(b.id);
    } catch (e) {
      if (e instanceof SyncError && e.transient) return { status: 'offline', dropped };
      if (q.bump(b.id) >= MAX_ATTEMPTS) {
        dropped.push(b);
        q.remove(b.id);
        continue;
      }
      return { status: 'retry', dropped };
    }
  }
  return { status: 'done', dropped };
}
