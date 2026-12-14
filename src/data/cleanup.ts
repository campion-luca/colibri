const QUEUE = 'colibri-queue';
const OLD_KEYS = ['colibri-v1', 'colibri-prefs', QUEUE];

/**
 * Toglie dal browser quello che aveva salvato Colibrì. Se in coda c'erano modifiche mai
 * arrivate al server non tocca niente: sarebbe l'unica copia. La sessione (`colibri-auth`)
 * resta, la usa anche Luca OS.
 */
export function removeColibriData(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(QUEUE) ?? '{}') as {
      state?: { queue?: unknown[] };
    };
    if (saved.state?.queue?.length) return;
    for (const key of OLD_KEYS) localStorage.removeItem(key);
  } catch {
    // contenuto illeggibile o archivio bloccato: si lascia com'è
  }
}
