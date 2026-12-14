import { useData } from '../data/store.ts';

/** Al posto dei dati, la prima volta che si apre un modulo su un dispositivo. */
export function Loading() {
  const failed = useData((s) => s.loadFailed);
  return (
    <p role="status" className="text-ink-2">
      {failed ? 'Non riesco a caricare i dati. Riprovo da solo tra poco.' : 'Carico…'}
    </p>
  );
}
