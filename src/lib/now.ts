import { createContext, useContext, useEffect, useState } from 'react';
import { nowIn, type Now } from './clock.ts';

const TICK_MS = 30_000;

/** Adesso, a Roma. Le azioni lo leggono al momento del tocco. */
export const getNow = (): Now => nowIn(new Date());

/** Adesso per il rendering: aggiornato ogni 30 s e al ritorno sull'app. */
export const NowContext = createContext<Now | null>(null);

export function useNow(): Now {
  const now = useContext(NowContext);
  if (!now) throw new Error('useNow fuori da NowContext');
  return now;
}

/** L'orologio dell'app: lo usa solo App, gli altri leggono `useNow`. */
export function useClock(): Now {
  const [now, setNow] = useState(getNow);
  useEffect(() => {
    const tick = () => {
      setNow(getNow());
    };
    const id = window.setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, []);
  return now;
}
