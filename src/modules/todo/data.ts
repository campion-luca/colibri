import { change, useData, useTable } from '../../data/store.ts';
import { getNow } from '../../lib/now.ts';
import type { NewTodo, Todo } from './types.ts';

/** Tutte le to do. `null` finché non sono state caricate la prima volta. */
export const useTodos = (): Todo[] | null => useTable('todos') as Todo[] | null;

export function addTodo(todo: NewTodo): void {
  change({
    type: 'insert',
    table: 'todos',
    row: {
      ...todo,
      id: crypto.randomUUID(),
      user_id: useData.getState().userId ?? undefined,
      done_on: null,
      created_at: new Date().toISOString(),
    },
  });
}

/** Completata oggi, oppure di nuovo aperta. */
export function setDone(id: string, done: boolean): void {
  change({
    type: 'update',
    table: 'todos',
    rowId: id,
    patch: { done_on: done ? getNow().day : null },
  });
}

export function deleteTodo(id: string): void {
  change({ type: 'delete', table: 'todos', rowId: id });
}

/** Dopo quanti giorni si nascondono le completate: `null` = Mai, `undefined` = non ancora caricato. */
export function useHideAfter(): number | null | undefined {
  const profiles = useTable('profiles');
  return profiles ? (profiles[0]?.hide_done_after_days ?? null) : undefined;
}

/** Cambia l'impostazione. Salva subito. */
export function setHideAfter(days: number | null): void {
  const { userId } = useData.getState();
  if (!userId) return;
  change({
    type: 'update',
    table: 'profiles',
    rowId: userId,
    patch: { hide_done_after_days: days },
  });
}
