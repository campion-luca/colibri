import { useId, type ReactNode } from 'react';
import { FieldError } from './FieldError.tsx';

/**
 * Scelta singola tra poche opzioni, sulle schede avorio. Sotto sono radio veri:
 * frecce della tastiera e lettori di schermo funzionano.
 */
export function Choice<T extends string>({
  label,
  options,
  value,
  error,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string; mark?: ReactNode }[];
  value: T | null;
  error?: string;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 text-sm text-ink-2">{label}</legend>
      <div className="flex rounded-control border border-ink-2 p-0.5">
        {options.map((o) => (
          <label
            key={o.id}
            className="flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[8px] px-1 text-center text-[15px] leading-tight has-checked:bg-ink has-checked:text-card has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name={id}
              className="sr-only"
              checked={value === o.id}
              onChange={() => {
                onChange(o.id);
              }}
            />
            {o.mark}
            {o.label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
