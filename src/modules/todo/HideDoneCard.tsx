import { Card } from '../../ui/Card.tsx';
import { Choice } from '../../ui/Choice.tsx';
import { Loading } from '../../ui/Loading.tsx';
import { setHideAfter, useHideAfter } from './data.ts';
import { HIDE_AFTER } from './logic.ts';

const OPTIONS = HIDE_AFTER.map((o) => ({ id: String(o.days), label: o.label }));

/** To do nelle Impostazioni: quando nascondere quelle completate. Si salva scegliendo. */
export function HideDoneCard() {
  const days = useHideAfter();
  return (
    <Card title="To do">
      {days === undefined ? (
        <Loading />
      ) : (
        <>
          <Choice
            label="Nascondi le to do completate dopo"
            options={OPTIONS}
            value={String(days)}
            onChange={(id) => {
              setHideAfter(HIDE_AFTER.find((o) => String(o.days) === id)?.days ?? null);
            }}
          />
          <p className="mt-3 text-sm text-ink-2">
            Non si cancellano: scegliendo Mai si rivedono tutte.
          </p>
        </>
      )}
    </Card>
  );
}
