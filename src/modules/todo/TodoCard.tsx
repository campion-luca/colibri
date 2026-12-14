import { hrefOf } from '../../lib/route.ts';
import { OpenLink } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { useTodos } from './data.ts';
import { LISTS, openTodos } from './logic.ts';
import { TodoRow } from './TodoRow.tsx';

/** To do in home: le tre liste affiancate, solo le voci aperte. */
export function TodoCard() {
  const todos = useTodos();
  return (
    <Card title="To do" action={<OpenLink href={hrefOf('todo')} label="To do" />}>
      {!todos ? (
        <Loading />
      ) : (
        <div className="grid gap-x-8 gap-y-5 lg:grid-cols-3">
          {LISTS.map((l) => {
            const rows = openTodos(todos, l.id);
            return (
              <div key={l.id} className="min-w-0">
                <h3 className="border-b border-line pb-2 text-[15px] font-semibold">{l.label}</h3>
                {rows.length ? (
                  <ul className="divide-y divide-line">
                    {rows.map((t) => (
                      <TodoRow key={t.id} todo={t} />
                    ))}
                  </ul>
                ) : (
                  <p className="pt-2.5 text-ink-2">Niente di aperto.</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
