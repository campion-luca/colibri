import type { Edit } from '../lib/edit.ts';
import { Button } from './Button.tsx';

/** "Modifica", oppure "Annulla" e "Salva": in alto a destra nella pagina. */
export function EditActions<D>({
  edit,
  start,
  write,
}: {
  edit: Edit<D>;
  /** la bozza da cui partire; `null` = i dati non ci sono ancora */
  start: (() => D) | null;
  write: (draft: D) => Promise<boolean>;
}) {
  if (!edit.draft) {
    return (
      <Button
        look="ivory"
        disabled={!start}
        onClick={() => {
          if (start) edit.begin(start());
        }}
      >
        Modifica
      </Button>
    );
  }
  return (
    <>
      <div className="flex gap-2">
        <Button look="outline" disabled={edit.saving} onClick={edit.cancel}>
          Annulla
        </Button>
        <Button
          look="ivory"
          disabled={edit.saving}
          onClick={() => {
            void edit.save(write);
          }}
        >
          {edit.saving ? 'Salvo…' : 'Salva'}
        </Button>
      </div>
      {edit.problem && (
        <p role="alert" className="basis-full font-medium">
          {edit.problem}
        </p>
      )}
    </>
  );
}
