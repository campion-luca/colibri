import { useRef, useState } from 'react';
import { sb } from '../data/client.ts';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';

/*
 * Accesso con email e password (account creato dalla dashboard Supabase, iscrizioni
 * chiuse). Dopo il primo accesso la sessione resta salvata e si rinnova da sola.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loginError(e: { status?: number; code?: string; message: string }): string {
  if (e.code === 'invalid_credentials' || /invalid login credentials/i.test(e.message)) {
    return 'Email o password non corrette.';
  }
  if (e.code === 'email_not_confirmed') return 'Questo account non è ancora confermato.';
  if (e.status === 429) return 'Troppi tentativi: riprova tra qualche minuto.';
  return 'Accesso non riuscito. Controlla la connessione e riprova.';
}

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const emailField = useRef<HTMLInputElement>(null);
  const passwordField = useRef<HTMLInputElement>(null);

  const fail = (msg: string, field: HTMLInputElement | null) => {
    setError(msg);
    field?.focus();
  };

  const submit = async () => {
    const e = email.trim().toLowerCase();
    if (!EMAIL.test(e)) {
      fail('Scrivi un indirizzo email valido.', emailField.current);
      return;
    }
    if (!password) {
      fail('Scrivi la password.', passwordField.current);
      return;
    }
    setBusy(true);
    setError('');
    const { error: err } = await sb().auth.signInWithPassword({ email: e, password });
    setBusy(false);
    if (err) fail(loginError(err), passwordField.current);
  };

  return (
    <main className="grid min-h-dvh place-items-center px-4 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <form
        noValidate
        className="flex w-full max-w-[360px] flex-col gap-4 rounded-card bg-card p-6 text-ink scheme-light"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <h1 className="font-serif text-[34px] leading-tight">Luca OS</h1>
        <Field
          ref={emailField}
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          inputMode="email"
          enterKeyHint="next"
          autoFocus
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
          }}
        />
        <Field
          ref={passwordField}
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          enterKeyHint="go"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
          }}
        />
        <Button type="submit" disabled={busy}>
          {busy ? 'Accesso…' : 'Entra'}
        </Button>
        <p role="alert" className="min-h-5 text-sm font-medium">
          {error}
        </p>
      </form>
    </main>
  );
}
