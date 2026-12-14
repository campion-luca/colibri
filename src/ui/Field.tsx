import { useId, type InputHTMLAttributes, type Ref, type SelectHTMLAttributes } from 'react';
import { FieldError } from './FieldError.tsx';

type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

// appearance-none: su iOS i campi data altrimenti escono dalla scheda.
// 16px: così iOS non ingrandisce la pagina.
const BOX =
  'h-11 w-full min-w-0 appearance-none rounded-control border border-ink-2 bg-transparent px-3 text-base text-ink';

/** Campo di testo sulle schede avorio. */
export function Input({ className = '', ...props }: InputProps) {
  return <input className={`${BOX} ${className}`} {...props} />;
}

const LABEL = 'mb-1.5 block text-sm text-ink-2';

/** Campo con etichetta sopra e, se serve, il messaggio di errore sotto. */
export function Field({
  label,
  error,
  className = '',
  ...props
}: InputProps & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <Input
        id={id}
        className="text-left"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Scelta da un elenco, con etichetta sopra. */
export function Select({
  label,
  className = '',
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <select id={id} className={`${BOX} truncate pr-9`} {...props} />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-2.5 size-5 fill-none stroke-ink-2 stroke-[1.75]"
        >
          <path d="M7 10l5 5 5-5" />
        </svg>
      </div>
    </div>
  );
}
