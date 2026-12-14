import { useState } from 'react';
import { SyncError } from '../data/queue.ts';
import { useUnsavedGuard } from './route.ts';

/*
 * Modalità Modifica, uguale per Budget, Scorte, Routine e Tempi: si lavora su una bozza,
 * "Salva" la scrive in un colpo e torna alla lettura, "Annulla" la butta via.
 */

export interface Edit<D> {
  /** la bozza; `null` = sola lettura */
  draft: D | null;
  /** si è già provato a salvare: i campi sbagliati si segnalano */
  tried: boolean;
  saving: boolean;
  /** perché il salvataggio non è riuscito */
  problem: string | null;
  begin: (draft: D) => void;
  change: (update: (draft: D) => D) => void;
  cancel: () => void;
  /** `write` salva la bozza; restituisce false se ci sono campi da correggere */
  save: (write: (draft: D) => Promise<boolean>) => Promise<void>;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function useEdit<D>(): Edit<D> {
  const [state, setState] = useState<{ start: D; draft: D } | null>(null);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useUnsavedGuard(state !== null && !same(state.start, state.draft));

  const reset = (next: typeof state) => {
    setState(next);
    setTried(false);
    setProblem(null);
  };

  return {
    draft: state?.draft ?? null,
    tried,
    saving,
    problem,
    begin: (draft) => {
      reset({ start: draft, draft });
    },
    change: (update) => {
      setState((s) => s && { ...s, draft: update(s.draft) });
      setProblem(null);
    },
    cancel: () => {
      reset(null);
    },
    save: async (write) => {
      if (!state || saving) return;
      setSaving(true);
      setProblem(null);
      try {
        if (await write(state.draft)) {
          reset(null);
        } else {
          setTried(true);
          setProblem('Non ho salvato: correggi i campi segnalati.');
          // dopo il ridisegno: il primo campo sbagliato
          window.setTimeout(() => {
            document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus();
          }, 0);
        }
      } catch (e) {
        console.warn('[salva]', e);
        setProblem(
          e instanceof SyncError && !e.transient
            ? 'Non ho salvato: il server non ha accettato i dati. Le modifiche sono ancora qui.'
            : 'Non ho salvato: controlla la connessione e riprova. Le modifiche sono ancora qui.',
        );
      } finally {
        setSaving(false);
      }
    },
  };
}
