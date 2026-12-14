/*
 * Impegni dei calendari esterni (Apple). È l'unico punto da collegare: quando ci sarà una
 * sorgente vera basta che questo hook restituisca i suoi eventi, il resto è già pronto.
 */

export interface ExternalEvent {
  id: string;
  title: string;
  /** giorno intero: primo giorno, `YYYY-MM-DD`; altrimenti l'istante in ISO 8601 */
  start: string;
  /** giorno intero: ultimo giorno compreso; altrimenti l'istante in ISO 8601 */
  end: string;
  allDay: boolean;
}

const NONE: ExternalEvent[] = [];

/** Per ora nessun calendario è collegato. `null` = non ancora caricati. */
export const useExternalEvents = (): ExternalEvent[] | null => NONE;
