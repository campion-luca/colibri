import { diffDays, type Day } from '../../lib/date.ts';
import { parseEuro } from '../../lib/format.ts';
import type { NewTodo, Todo, TodoListId, Urgency } from './types.ts';

export const LISTS: readonly { id: TodoListId; label: string }[] = [
  { id: 'work', label: 'Lavoro' },
  { id: 'shopping', label: 'Da comprare' },
  { id: 'personal', label: 'Vita personale' },
];

export const URGENCIES: readonly { id: Urgency; label: string }[] = [
  { id: 'high', label: 'Alta' },
  { id: 'medium', label: 'Media' },
  { id: 'low', label: 'Bassa' },
];

const rank = (u: Urgency): number => URGENCIES.findIndex((x) => x.id === u);

/** Prima le più urgenti, poi la scadenza più vicina, poi le più vecchie. */
export const byUrgency = (a: Todo, b: Todo): number =>
  rank(a.urgency) - rank(b.urgency) ||
  (a.due ?? '9999').localeCompare(b.due ?? '9999') ||
  a.created_at.localeCompare(b.created_at);

/** Voci aperte di una lista, dalla più urgente. */
export function openTodos(todos: readonly Todo[], list: TodoListId): Todo[] {
  return todos.filter((t) => t.list === list && t.done_on === null).sort(byUrgency);
}

/** "Nascondi le to do completate dopo": giorni, `null` = Mai. */
export const HIDE_AFTER: readonly { days: number | null; label: string }[] = [
  { days: null, label: 'Mai' },
  { days: 14, label: '2 settimane' },
  { days: 30, label: '1 mese' },
  { days: 90, label: '3 mesi' },
];

/** Voci completate di una lista, dalla più recente, senza quelle fatte da `hideAfter` giorni o più. */
export function doneTodos(
  todos: readonly Todo[],
  list: TodoListId,
  today: Day,
  hideAfter: number | null,
): Todo[] {
  return todos
    .filter(
      (t) =>
        t.list === list &&
        t.done_on !== null &&
        (hideAfter === null || diffDays(t.done_on, today) < hideAfter),
    )
    .sort(
      (a, b) =>
        (b.done_on ?? '').localeCompare(a.done_on ?? '') ||
        b.created_at.localeCompare(a.created_at),
    );
}

/** Totale dei prezzi delle voci aperte di "Da comprare". */
export const shoppingTotal = (todos: readonly Todo[]): number =>
  // in centesimi: così i decimali non si sporcano sommando
  openTodos(todos, 'shopping').reduce((sum, t) => sum + Math.round((t.price ?? 0) * 100), 0) / 100;

/** Quello che c'è nei campi del modulo di aggiunta. */
export interface TodoDraft {
  title: string;
  list: TodoListId;
  urgency: Urgency | null;
  due: string;
  price: string;
}

export type DraftErrors = Partial<Record<'title' | 'urgency' | 'price', string>>;

/** Controlla i campi: la voce pronta da salvare, oppure un messaggio per ogni campo sbagliato. */
export function checkDraft(
  d: TodoDraft,
): { ok: true; todo: NewTodo } | { ok: false; errors: DraftErrors } {
  const errors: DraftErrors = {};
  const title = d.title.trim();
  if (!title) errors.title = 'Scrivi cosa c’è da fare.';
  else if (title.length > 500) errors.title = 'Al massimo 500 caratteri.';
  if (!d.urgency) errors.urgency = 'Scegli l’urgenza.';
  const hasPrice = d.list === 'shopping' && d.price.trim() !== '';
  const price = hasPrice ? parseEuro(d.price) : null;
  if (hasPrice && price === null) errors.price = 'Scrivi un importo, per esempio 25.';
  if (!d.urgency || Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    todo: { title, list: d.list, urgency: d.urgency, due: d.due || null, price },
  };
}
