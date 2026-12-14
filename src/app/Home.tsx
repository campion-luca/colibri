import { fmtDayLong, greeting } from '../lib/format.ts';
import { useNow } from '../lib/now.ts';
import { HOME_CARDS } from '../modules/registry.ts';

/** Saluto, data di oggi e le schede dei moduli che ne hanno una. */
export function Home() {
  const now = useNow();
  return (
    <>
      <header className="mb-6">
        <h1 className="font-serif text-[34px] leading-tight md:text-[42px]">
          {greeting(now.minute)}, Luca
        </h1>
        <p className="mt-1 text-mist">{fmtDayLong(now.day)}</p>
      </header>
      <div className="grid gap-4">
        {HOME_CARDS.map(({ id, Card }) => (
          <Card key={id} />
        ))}
      </div>
    </>
  );
}
