import type { ButtonHTMLAttributes } from 'react';

const BASE =
  'inline-flex min-h-11 items-center justify-center rounded-control px-4 text-[15px] font-medium';

const LOOK = {
  /** principale, sulle schede avorio */
  ink: 'bg-ink text-card outline-ink',
  /** secondario, sulle schede avorio */
  line: 'border border-line text-ink hover:bg-selected',
  /** principale, sul nero */
  ivory: 'bg-card text-ink outline-card',
  /** secondario, sul nero */
  outline: 'border border-mist text-card',
};

export function Button({
  look = 'ink',
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof LOOK }) {
  return (
    <button
      type={type}
      className={`${BASE} ${LOOK[look]} disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

/** "Apri" sulle schede della home: stesso ingombro di un pulsante, porta alla pagina del modulo. */
export function OpenLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} aria-label={`Apri ${label}`} className={`${BASE} ${LOOK.line}`}>
      Apri
    </a>
  );
}

/** × per eliminare una riga, sulle schede avorio. */
export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="-mr-2 grid size-11 flex-none place-items-center rounded-control text-xl leading-none text-ink-2 hover:bg-selected hover:text-ink"
      onClick={onClick}
    >
      ×
    </button>
  );
}
