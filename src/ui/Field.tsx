import type { InputHTMLAttributes, Ref } from 'react';

/** Campo di testo con etichetta, sulle schede avorio. 16px: così iOS non ingrandisce la pagina. */
export function Field({
  label,
  ref,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; ref?: Ref<HTMLInputElement> }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-ink-2">
      {label}
      <input
        ref={ref}
        className="h-11 w-full rounded-control border border-ink-2 bg-transparent px-3 text-base text-ink"
        {...props}
      />
    </label>
  );
}
