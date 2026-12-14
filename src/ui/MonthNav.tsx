import { addMonths, type Month } from '../lib/date.ts';
import { fmtMonth } from '../lib/format.ts';

const ARROW = 'grid size-11 place-items-center rounded-control text-2xl leading-none';

/** Mese mostrato, con le frecce per cambiarlo. Senza `onChange` il mese è fisso. */
export function MonthNav({
  month,
  onChange,
  onCard = false,
}: {
  month: Month;
  onChange?: (month: Month) => void;
  /** sta su una scheda avorio */
  onCard?: boolean;
}) {
  const strong = onCard ? 'text-ink' : 'text-card';
  const arrow = `${ARROW} ${onCard ? 'hover:text-ink' : 'hover:text-card'}`;
  return (
    <div className={`flex min-h-11 items-center gap-1 ${onCard ? 'text-ink-2' : 'text-mist'}`}>
      {onChange && (
        <button
          type="button"
          aria-label="Mese precedente"
          className={`-ml-3 ${arrow}`}
          onClick={() => {
            onChange(addMonths(month, -1));
          }}
        >
          ‹
        </button>
      )}
      <p aria-live="polite" className={`text-center ${strong} ${onChange ? 'min-w-36' : ''}`}>
        {fmtMonth(month)}
      </p>
      {onChange && (
        <button
          type="button"
          aria-label="Mese successivo"
          className={arrow}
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
