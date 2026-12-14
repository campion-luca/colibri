import { useEdit } from '../lib/edit.ts';
import { Button, RemoveButton } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { EditActions } from '../ui/EditActions.tsx';
import { Input } from '../ui/Field.tsx';
import { FieldError } from '../ui/FieldError.tsx';
import { Loading } from '../ui/Loading.tsx';
import { saveTopics, useTopics } from './data.ts';
import { sortTopics, startTopics, topicChanges, type TopicsDraft } from './logic.ts';
import { TopicDot } from './TopicDot.tsx';

/** Macro-argomenti nelle Impostazioni: nome e colore. */
export function TopicsCard() {
  const topics = useTopics();
  const edit = useEdit<TopicsDraft>();
  return (
    <Card
      title="Macro-argomenti"
      action={
        <EditActions
          onCard
          edit={edit}
          start={topics && (() => startTopics(topics))}
          write={saveTopics}
        />
      }
    >
      {!topics ? (
        <Loading />
      ) : edit.draft ? (
        <EditView draft={edit.draft} tried={edit.tried} change={edit.change} />
      ) : topics.length ? (
        <ul className="divide-y divide-line">
          {sortTopics(topics).map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-2.5">
              <TopicDot topic={t} />
              {t.name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">Nessun macro-argomento.</p>
      )}
    </Card>
  );
}

function EditView({
  draft,
  tried,
  change,
}: {
  draft: TopicsDraft;
  tried: boolean;
  change: (update: (d: TopicsDraft) => TopicsDraft) => void;
}) {
  const outcome = tried ? topicChanges(draft, '') : null;
  const errors = outcome && !outcome.ok ? outcome.errors : {};
  const setRow = (id: string, patch: { name?: string; color?: string }) => {
    change((d) => ({ ...d, rows: d.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  };
  return (
    <>
      <p className="mb-3 text-sm text-ink-2">
        Togliendo un argomento, le sue scorte e routine restano, senza argomento.
      </p>
      <ul className="grid gap-2 not-empty:mb-3">
        {draft.rows.map((r) => (
          <li key={r.id}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label={`Colore${r.name ? ` di ${r.name}` : ''}`}
                className="h-11 w-14 flex-none cursor-pointer rounded-control border border-ink-2 bg-transparent p-1"
                value={r.color}
                onChange={(e) => {
                  setRow(r.id, { color: e.target.value });
                }}
              />
              <Input
                aria-label="Nome"
                placeholder="Nome"
                autoComplete="off"
                autoFocus={!draft.originals.some((t) => t.id === r.id)}
                aria-invalid={errors[r.id]?.name ? true : undefined}
                value={r.name}
                onChange={(e) => {
                  setRow(r.id, { name: e.target.value });
                }}
              />
              <RemoveButton
                label={`Elimina ${r.name || 'riga'}`}
                onClick={() => {
                  change((d) => ({ ...d, rows: d.rows.filter((x) => x.id !== r.id) }));
                }}
              />
            </div>
            <FieldError>{errors[r.id]?.name}</FieldError>
          </li>
        ))}
      </ul>
      <Button
        look="line"
        className="w-full"
        onClick={() => {
          change((d) => ({
            ...d,
            rows: [...d.rows, { id: crypto.randomUUID(), name: '', color: '#5f5b51' }],
          }));
        }}
      >
        + Aggiungi argomento
      </Button>
    </>
  );
}
