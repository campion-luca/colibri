import { fmtEuro } from '../../lib/format.ts';
import { Meter } from '../../ui/Meter.tsx';
import type { Totals } from './logic.ts';

/** Disponibile del mese e barra di quanto è già uscito. Uguale in pagina e in home. */
export function Available({ totals }: { totals: Totals }) {
  const { income, out, available } = totals;
  const share = income > 0 ? out / income : out > 0 ? 1 : 0;
  const text =
    income > 0
      ? `Uscite: ${Math.round(share * 100)}% delle entrate`
      : 'Nessuna entrata in questo mese';
  return (
    <div>
      <p className="text-sm text-ink-2">Disponibile</p>
      <p className="mb-3 text-[34px] leading-tight font-semibold num">{fmtEuro(available)}</p>
      <Meter label="Uscite sulle entrate" value={share} text={text} />
      <p className="mt-2 text-sm text-ink-2 num">{text}</p>
    </div>
  );
}

/** Righe "etichetta … importo". */
export function Amounts({ rows }: { rows: readonly { label: string; amount: number }[] }) {
  return (
    <dl className="num">
      {rows.map((r) => (
        <div
          key={r.label}
          className="flex justify-between gap-4 border-b border-line py-2.5 last:border-b-0"
        >
          <dt className="text-ink-2">{r.label}</dt>
          <dd className="whitespace-nowrap">{fmtEuro(r.amount)}</dd>
        </div>
      ))}
    </dl>
  );
}
