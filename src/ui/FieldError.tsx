/** Messaggio accanto a un campo sbagliato. */
export function FieldError({ id, children }: { id?: string; children?: string }) {
  return (
    <p id={id} role="alert" className="text-sm font-semibold text-ink">
      {children && <span className="mt-1.5 block">{children}</span>}
    </p>
  );
}
