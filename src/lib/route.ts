import { useEffect, useSyncExternalStore } from 'react';

/*
 * Indirizzi delle pagine: `#/budget`, `#/todo`… La Home è `#/`.
 * Con il cancelletto il server serve sempre lo stesso file: nessuna regola su Vercel,
 * e i tasti avanti/indietro funzionano da soli.
 */

export const hrefOf = (id: string): string => `#/${id}`;
export const HOME_HREF = hrefOf('');

const LEAVE = 'Hai modifiche non salvate. Vuoi uscire senza salvarle?';

const fromAddress = (): string => /^#\/([^/?]+)/.exec(window.location.hash)?.[1] ?? '';

/** Pagina mostrata: di solito è quella dell'indirizzo, tranne mentre si chiede conferma. */
let shown = typeof window === 'undefined' ? '' : fromAddress();
/** c'è una pagina con modifiche non salvate */
let unsaved = false;

function subscribe(onChange: () => void): () => void {
  const onHash = () => {
    const next = fromAddress();
    if (next === shown) return;
    if (unsaved && !window.confirm(LEAVE)) {
      // si resta: l'indirizzo torna quello della pagina aperta
      window.history.replaceState(null, '', hrefOf(shown));
      return;
    }
    shown = next;
    onChange();
  };
  window.addEventListener('hashchange', onHash);
  return () => {
    window.removeEventListener('hashchange', onHash);
  };
}

/** Id della pagina aperta (stringa vuota = Home). La usa solo App. */
export const useRoute = (): string => useSyncExternalStore(subscribe, () => shown);

/** Finché `active` è vero, cambiare sezione o chiudere la scheda chiede conferma. */
export function useUnsavedGuard(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    unsaved = true;
    const onClose = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onClose);
    return () => {
      unsaved = false;
      window.removeEventListener('beforeunload', onClose);
    };
  }, [active]);
}
