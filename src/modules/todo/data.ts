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
