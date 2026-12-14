import type { Session } from '@supabase/auth-js';
import { create } from 'zustand';
import { AUTH_STORAGE_KEY, SYNC_ENABLED, supabase } from '../data/client.ts';
import { startSync, stopSync } from '../data/store.ts';

/** local: senza Supabase (sviluppo e prove) · loading · signedOut · signedIn */
export type AuthStatus = 'local' | 'loading' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
}

/**
 * C'è una sessione salvata? Si legge subito all'avvio, così l'app si apre con i dati in
 * cache senza aspettare il rinnovo del token (che dopo un'ora passa dalla rete).
 */
function hasSavedSession(): boolean {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as { refresh_token?: string; user?: { id?: string } };
    return Boolean(s.refresh_token && s.user?.id);
  } catch {
    return false;
  }
}

export const useAuth = create<AuthState>()(() => ({
  status: !SYNC_ENABLED ? 'local' : hasSavedSession() ? 'signedIn' : 'loading',
}));

let started = false;
let syncingFor: string | null = null;

/** Ascolta la sessione (salvata e rinnovata da auth-js) e avvia lo scambio dei dati. */
export function initAuth(): void {
  if (started || !supabase) return;
  started = true;
  const apply = (session: Session | null) => {
    const uid = session?.user.id ?? null;
    useAuth.setState({ status: uid ? 'signedIn' : 'signedOut' });
    if (uid === syncingFor) return;
    syncingFor = uid;
    if (!uid) {
      stopSync();
      return;
    }
    // fuori dalla callback: auth-js sconsiglia chiamate al client da qui dentro
    window.setTimeout(() => {
      if (syncingFor === uid) startSync(uid);
    }, 0);
  };
  supabase.auth.onAuthStateChange((_event, session) => {
    apply(session);
  });
}
