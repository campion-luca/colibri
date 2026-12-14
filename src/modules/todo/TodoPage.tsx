import { fmtEuro } from '../../lib/format.ts';
import { useNow } from '../../lib/now.ts';
import { Card } from '../../ui/Card.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { Page } from '../../ui/Page.tsx';
import { useHideAfter, useTodos } from './data.ts';
import { LISTS, doneTodos, openTodos, shoppingTotal } from './logic.ts';
import { TodoForm } from './TodoForm.tsx';
import { TodoRow } from './TodoRow.tsx';

export function TodoPage() {
  const todos = useTodos();
  const hideAfter = useHideAfter() ?? null;
  const today = useNow().day;
  return (
    <Page title="To do">
      {!todos ? (
        <Card>
          <Loading />
        </Card>
      ) : (
        <>
          <TodoForm />
          <div className="grid items-start gap-4 lg:grid-cols-3">
            {LISTS.map((l) => {
              const rows = [...openTodos(todos, l.id), ...doneTodos(todos, l.id, today, hideAfter)];
              return (
                <Card
                  key={l.id}
                  title={l.label}
                  action={
                    l.id === 'shopping' && (
                      <span className="text-ink-2 num">Totale {fmtEuro(shoppingTotal(todos))}</span>
                    )
                  }
                >
                  {rows.length ? (
                    <ul className="divide-y divide-line">
                      {rows.map((t) => (
                        <TodoRow key={t.id} todo={t} canDelete />
                      ))}
                    </ul>
                  ) : (
                    <p className="text-ink-2">Lista vuota.</p>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
    </Page>
  );
}
