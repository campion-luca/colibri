import type { Tables } from '../../data/database.types.ts';
import type { Day } from '../../lib/date.ts';

export type TodoListId = 'work' | 'shopping' | 'personal';
export type Urgency = 'high' | 'medium' | 'low';

export type Todo = Omit<Tables<'todos'>, 'list' | 'urgency'> & {
  list: TodoListId;
  urgency: Urgency;
};

/** Una voce nuova, già controllata. */
export interface NewTodo {
  title: string;
  list: TodoListId;
  urgency: Urgency;
  due: Day | null;
  price: number | null;
}
