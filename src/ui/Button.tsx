import type { ButtonHTMLAttributes } from 'react';

const BASE =
  'inline-flex min-h-11 items-center justify-center rounded-control px-4 text-[15px] font-medium';

/** Pulsante principale sulle schede avorio. */
export function Button({
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`${BASE} bg-ink text-card outline-ink disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

/** "Apri" sulle schede della home: stesso ingombro di un pulsante, porta alla pagina del modulo. */
export function OpenLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      aria-label={`Apri ${label}`}
      className={`${BASE} border border-line text-ink hover:bg-selected`}
    >
      Apri
    </a>
  );
}
