import { useEffect } from 'react';
import { NowContext, useClock } from '../lib/now.ts';
import { useRoute } from '../lib/route.ts';
import { MODULES } from '../modules/registry.ts';
import { Home } from './Home.tsx';
import { Nav } from './Nav.tsx';
import { SyncNotice } from './SyncNotice.tsx';

export function App() {
  const now = useClock();
  const route = useRoute();
  // un indirizzo sconosciuto porta alla Home
  const active = MODULES.find((m) => m.id === route);
  const Page = active?.Page ?? Home;

  useEffect(() => {
    document.title = active ? `${active.label} · Luca OS` : 'Luca OS';
    window.scrollTo(0, 0);
  }, [active]);

  return (
    <NowContext value={now}>
      <Nav activeId={active?.id ?? null} />
      <main className="pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-(--bottombar) pl-[env(safe-area-inset-left)] md:pb-0 md:pl-(--sidebar)">
        <div className="mx-auto max-w-[1120px] px-4 py-6 md:px-8 md:py-10">
          <SyncNotice />
          <Page />
        </div>
      </main>
    </NowContext>
  );
}
