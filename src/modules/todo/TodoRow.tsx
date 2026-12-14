import { fmtDayShort, fmtEuro } from '../../lib/format.ts';
import { deleteTodo, setDone } from './data.ts';
import { URGENCIES } from './logic.ts';
import type { Todo } from './types.ts';
import { UrgencyMark } from './UrgencyMark.tsx';

/** Una voce: si spunta toccandola. La × c'è solo nella pagina To do. */
export function TodoRow({ todo, canDelete = false }: { todo: Todo; canDelete?: boolean }) {
  const done = todo.done_on !== null;
  return (
    <li className="flex items-start gap-1">
      <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer gap-3 py-2.5">
        <input
          type="checkbox"
          className="mt-0.5 size-5 flex-none cursor-pointer accent-ink"
          checked={done}
          onChange={(e) => {
            setDone(todo.id, e.target.checked);
          }}
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block leading-6 wrap-anywhere ${done ? 'text-ink-2 line-through' : ''}`}
          >
            {todo.title}
          </span>
          {!done && (
            <span className="flex flex-wrap items-center gap-x-2 text-sm text-ink-2 num">
              <UrgencyMark urgency={todo.urgency} />
              {URGENCIES.find((u) => u.id === todo.urgency)?.label}
              {todo.due && <span>· entro {fmtDayShort(todo.due)}</span>}
              {todo.price !== null && <span>· {fmtEuro(todo.price)}</span>}
            </span>
          )}
        </span>
      </label>
      {canDelete && (
        <button
          type="button"
          aria-label={`Elimina ${todo.title}`}
          className="-mr-2 grid size-11 flex-none place-items-center rounded-control text-xl leading-none text-ink-2 hover:bg-selected hover:text-ink"
          onClick={() => {
            deleteTodo(todo.id);
          }}
        >
          ×
        </button>
      )}
    </li>
  );
}
