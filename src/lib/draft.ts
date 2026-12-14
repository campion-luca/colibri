/*
 * Da una bozza della modalità Modifica a quello che va scritto: solo le righe nuove o
 * cambiate e gli id di quelle tolte. Vale per le tabelle dove ogni riga sta da sola
 * (Scorte, Routine, macro-argomenti).
 */

/** Messaggi per campo. */
export type FieldErrors<F extends string> = Partial<Record<F, string>>;

export type Outcome<T, F extends string> =
  | { ok: true; upserts: T[]; deleted: string[] }
  | { ok: false; errors: Partial<Record<string, FieldErrors<F>>> };

export function draftOutcome<R extends { id: string }, T extends { id: string }, F extends string>(
  originals: readonly T[],
  rows: readonly R[],
  /** la riga pronta da salvare, gli errori, oppure `null` se è nuova e vuota: si ignora */
  check: (row: R, original: T | undefined) => { row: T } | { errors: FieldErrors<F> } | null,
): Outcome<T, F> {
  const errors: Partial<Record<string, FieldErrors<F>>> = {};
  const upserts: T[] = [];
  for (const r of rows) {
    const original = originals.find((o) => o.id === r.id);
    const c = check(r, original);
    if (!c) continue;
    if ('errors' in c) errors[r.id] = c.errors;
    else if (JSON.stringify(original) !== JSON.stringify(c.row)) upserts.push(c.row);
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  const deleted = originals.filter((o) => !rows.some((r) => r.id === o.id)).map((o) => o.id);
  return { ok: true, upserts, deleted };
}

/** Controllo comune a tutti i nomi. */
export const nameError = (name: string, max: number): string | undefined =>
  !name ? 'Scrivi il nome.' : name.length > max ? `Al massimo ${max} caratteri.` : undefined;
