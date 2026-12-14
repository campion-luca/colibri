import { useSyncExternalStore } from 'react';

/*
 * Indirizzi delle pagine: `#/budget`, `#/todo`… La Home è `#/`.
 * Con il cancelletto il server serve sempre lo stesso file: nessuna regola su Vercel,
 * e i tasti avanti/indietro funzionano da soli.
 */

export const hrefOf = (id: string): string => `#/${id}`;
export const HOME_HREF = hrefOf('');

const current = (): string => /^#\/([^/?]+)/.exec(window.location.hash)?.[1] ?? '';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
  };
}

/** Id della pagina aperta (stringa vuota = Home). */
export const useRoute = (): string => useSyncExternalStore(subscribe, current);
