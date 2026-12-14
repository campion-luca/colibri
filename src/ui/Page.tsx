import type { ReactNode } from 'react';

/** Pagina di un modulo: titolo in serif, azioni in alto a destra, schede sotto. */
export function Page({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <header className="mb-6 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[34px] leading-tight md:text-[42px]">{title}</h1>
        {actions}
      </header>
      <div className="grid gap-4">{children}</div>
    </>
  );
}
