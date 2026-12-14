import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { FieldError } from './FieldError.tsx';

/** Campo di testo con etichetta, sulle schede avorio. 16px: così iOS non ingrandisce la pagina. */
export function Field({
  label,
  error,
  ref,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        // appearance-none: su iOS i campi data altrimenti escono dalla scheda
        className="h-11 w-full min-w-0 appearance-none rounded-control border border-ink-2 bg-transparent px-3 text-left text-base text-ink"
        {...props}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}
