import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { FieldError } from './FieldError.tsx';

type InputProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

/** Campo di testo sulle schede avorio. 16px: così iOS non ingrandisce la pagina. */
export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      // appearance-none: su iOS i campi data altrimenti escono dalla scheda
      className={`h-11 w-full min-w-0 appearance-none rounded-control border border-ink-2 bg-transparent px-3 text-base text-ink ${className}`}
      {...props}
    />
  );
}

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
      <label htmlFor={id} className="mb-1.5 block text-sm text-ink-2">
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
