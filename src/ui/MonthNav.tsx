import { addMonths, type Month } from '../lib/date.ts';
import { fmtMonth } from '../lib/format.ts';

const ARROW =
  'grid size-11 place-items-center rounded-control text-2xl leading-none hover:text-card';

/** Mese mostrato, con le frecce per cambiarlo. Senza `onChange` il mese è fisso. */
export function MonthNav({ month, onChange }: { month: Month; onChange?: (month: Month) => void }) {
  return (
    <div className="flex min-h-11 items-center gap-1 text-mist">
      {onChange && (
        <button
          type="button"
          aria-label="Mese precedente"
          className={`-ml-3 ${ARROW}`}
          onClick={() => {
            onChange(addMonths(month, -1));
          }}
        >
          ‹
        </button>
      )}
      <p aria-live="polite" className={`text-center text-card ${onChange ? 'min-w-36' : ''}`}>
        {fmtMonth(month)}
      </p>
      {onChange && (
        <button
          type="button"
          aria-label="Mese successivo"
          className={ARROW}
          onClick={() => {
            onChange(addMonths(month, 1));
          }}
        >
          ›
        </button>
      )}
    </div>
  );
}
