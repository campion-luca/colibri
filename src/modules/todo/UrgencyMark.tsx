import type { Urgency } from './types.ts';

const COLOR: Record<Urgency, string> = { high: 'bg-high', medium: 'bg-medium', low: 'bg-low' };

/** Il quadratino dell'urgenza, lo stesso del calendario. Il nome va scritto accanto. */
export function UrgencyMark({ urgency }: { urgency: Urgency }) {
  return (
    <span aria-hidden="true" className={`size-2.5 flex-none rounded-[2px] ${COLOR[urgency]}`} />
  );
}
