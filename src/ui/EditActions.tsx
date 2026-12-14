import type { Edit } from '../lib/edit.ts';
import { Button } from './Button.tsx';

/** "Modifica", oppure "Annulla" e "Salva": in alto a destra nella pagina, o in una scheda. */
export function EditActions<D>({
  edit,
  start,
  write,
  onCard = false,
}: {
  edit: Edit<D>;
  /** la bozza da cui partire; `null` = i dati non ci sono ancora */
  start: (() => D) | null;
  write: (draft: D) => Promise<boolean>;
  /** sta nel titolo di una scheda avorio */
  onCard?: boolean;
}) {
  const main = onCard ? 'ink' : 'ivory';
  const secondary = onCard ? 'line' : 'outline';
  if (!edit.draft) {
    return (
      <Button
        look={onCard ? secondary : main}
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
        <Button look={secondary} disabled={edit.saving} onClick={edit.cancel}>
          Annulla
        </Button>
        <Button
          look={main}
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
