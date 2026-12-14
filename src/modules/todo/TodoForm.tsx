import { useRef, useState } from 'react';
import { Button } from '../../ui/Button.tsx';
import { Card } from '../../ui/Card.tsx';
import { Choice } from '../../ui/Choice.tsx';
import { Field } from '../../ui/Field.tsx';
import { addTodo } from './data.ts';
import { LISTS, URGENCIES, checkDraft, type DraftErrors, type TodoDraft } from './logic.ts';
import { UrgencyMark } from './UrgencyMark.tsx';

const EMPTY = { title: '', urgency: null, due: '', price: '' } as const;
const URGENCY_OPTIONS = URGENCIES.map((u) => ({ ...u, mark: <UrgencyMark urgency={u.id} /> }));

/** Aggiunta di una voce. Dopo il salvataggio resta sulla stessa lista, pronta per la prossima. */
export function TodoForm() {
  const [draft, setDraft] = useState<TodoDraft>({ ...EMPTY, list: 'work' });
  const [errors, setErrors] = useState<DraftErrors>({});
  const titleField = useRef<HTMLInputElement>(null);

  // correggendo un campo sparisce il suo messaggio
  const edit = (patch: Partial<TodoDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([field]) => !(field in patch))));
  };

  const submit = () => {
    const r = checkDraft(draft);
    if (!r.ok) {
      setErrors(r.errors);
      if (r.errors.title) titleField.current?.focus();
      return;
    }
    addTodo(r.todo);
    setDraft({ ...EMPTY, list: draft.list });
    setErrors({});
    titleField.current?.focus();
  };

  return (
    <Card>
      <form
        noValidate
        className="grid items-start gap-4 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field
          ref={titleField}
          className="lg:col-span-6"
          label="Cosa"
          name="title"
          autoComplete="off"
          enterKeyHint="done"
          value={draft.title}
          error={errors.title}
          onChange={(e) => {
            edit({ title: e.target.value });
          }}
        />
        <div className="lg:col-span-3">
          <Choice
            label="Lista"
            options={LISTS}
            value={draft.list}
            onChange={(list) => {
              edit({ list });
            }}
          />
        </div>
        <div className="lg:col-span-3">
          <Choice
            label="Urgenza"
            options={URGENCY_OPTIONS}
            value={draft.urgency}
            error={errors.urgency}
            onChange={(urgency) => {
              edit({ urgency });
            }}
          />
        </div>
        <Field
          className="lg:col-span-2"
          label="Scadenza (facoltativa)"
          name="due"
          type="date"
          value={draft.due}
          onChange={(e) => {
            edit({ due: e.target.value });
          }}
        />
        {draft.list === 'shopping' && (
          <Field
            className="lg:col-span-2"
            label="Prezzo in € (facoltativo)"
            name="price"
            inputMode="decimal"
            autoComplete="off"
            value={draft.price}
            error={errors.price}
            onChange={(e) => {
              edit({ price: e.target.value });
            }}
          />
        )}
        {/* allineato ai campi: sopra c'è lo spazio di un'etichetta */}
        <Button type="submit" className="lg:col-span-2 lg:col-start-5 lg:mt-[26px]">
          Aggiungi
        </Button>
      </form>
    </Card>
  );
}
