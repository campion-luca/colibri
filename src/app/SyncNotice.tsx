import { dismissRejected, useData } from '../data/store.ts';

/** Avviso in cima alla pagina, solo quando qualcosa non è ancora (o non è stato) salvato online. */
export function SyncNotice() {
  const waiting = useData((s) => s.waiting && s.outbox.length > 0);
  const rejected = useData((s) => s.rejected);
  const stale = useData((s) => s.loadFailed && Object.keys(s.rows).length > 0);
  return (
    <div role="status" className="text-sm text-mist">
      {rejected ? (
        <p className="mb-4 flex flex-wrap items-center gap-x-3 rounded-control border border-mist px-3 text-card">
          <span className="py-2">
            Una modifica non è stata accettata dal server ed è stata annullata.
          </span>
          <button type="button" className="min-h-11 font-semibold" onClick={dismissRejected}>
            Ho capito
          </button>
        </p>
      ) : waiting ? (
        <p className="mb-4">
          Modifiche salvate solo su questo dispositivo: le invio appena torna la connessione.
        </p>
      ) : stale ? (
        <p className="mb-4">Senza connessione: vedi l’ultima copia salvata.</p>
      ) : null}
    </div>
  );
}
