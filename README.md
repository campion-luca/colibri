# Luca OS

Gestionale personale a moduli: To do, Budget, Scorte, Routine, Tempi, Calendario. PWA in React 19 + Vite + TypeScript, Tailwind v4, Zustand, Supabase.

Specifica e decisioni: [LUCA-OS.md](LUCA-OS.md).

> Nasce dal repo di Colibrì: la vecchia app è nella storia git. Le sue tabelle su Supabase (`items`, `ideas`, `events`, `day_history`, `pauses`, `push_subscriptions`, `notif_sent`) ci sono ancora, ma Luca OS non le usa. Per averne una copia: `pbcopy < supabase/export-colibri.sql`, poi incolla in _SQL Editor → New query_.

## Avvio

```sh
npm install
npm run dev -- --port 5199    # http://localhost:5199
npm run dev:host              # anche dal telefono sulla stessa Wi-Fi
```

Serve il login. Senza le variabili Supabase l'app si apre lo stesso, ma non salva niente: va bene solo per guardare l'interfaccia.

## Com'è fatto

| cartella              | cosa c'è                                                              |
| --------------------- | --------------------------------------------------------------------- |
| `src/app`             | guscio dell'app: login, menù, home                                    |
| `src/modules/<id>`    | un modulo: pagina, scheda per la home, logica, tipi, query            |
| `src/topics`          | macro-argomenti: li usano Scorte, Routine, Calendario e Impostazioni  |
| `src/ui`              | componenti di base condivisi (scheda, pagina, pulsante, campo, icone) |
| `src/lib`             | date e orologio di Roma, formati, indirizzi                           |
| `src/data`            | client Supabase, tipi del database, coda delle scritture              |
| `supabase/migrations` | schema del database                                                   |

**Aggiungere un modulo:** crea `src/modules/<id>/index.ts` che esporta un `ModuleDef` e aggiungilo a [src/modules/registry.ts](src/modules/registry.ts). Menù, indirizzo `#/<id>` e home leggono da lì.

**Leggere e scrivere dati:** un modulo usa `useTable('<tabella>')` e `change(...)` di [src/data/store.ts](src/data/store.ts). Le modifiche si vedono subito, si salvano sul dispositivo e partono verso Supabase appena c'è rete; tornando sull'app i dati si ricaricano. Vale per ogni tabella con `id` e `user_id`.

**Modalità Modifica:** `useEdit` ([src/lib/edit.ts](src/lib/edit.ts)) tiene la bozza e chiede conferma prima di uscire, `EditActions` mostra Modifica / Annulla / Salva, `saveTable` scrive tutto con la funzione `save_*` del modulo (`saveTables` se le tabelle sono più di una, come in Tempi). Scorte è l'esempio da copiare; `draftOutcome` ([src/lib/draft.ts](src/lib/draft.ts)) ricava dalla bozza le righe da scrivere.

**Calendario:** `monthItems` ([src/modules/calendario/logic.ts](src/modules/calendario/logic.ts)) mette insieme to do, routine, scorte e impegni esterni. Gli impegni esterni arrivano solo da [events.ts](src/modules/calendario/events.ts), che per ora restituisce un elenco vuoto: è il punto da collegare per il calendario Apple.

## Supabase

1. Progetto ospitato in EU (Francoforte). Auth: provider Email con **email e password**. L'account si crea dalla dashboard (_Authentication → Users → Add user_, con "Auto Confirm User"); le iscrizioni restano chiuse.
2. `.env.local` nella cartella del progetto (è in `.gitignore`):

   ```sh
   VITE_SUPABASE_URL=https://<ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   # solo per i test RLS: mai con prefisso VITE_
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

3. Le migrazioni stanno in `supabase/migrations`. Se la CLI ha i permessi sul progetto: `npm run db:push`. Altrimenti si copiano negli appunti e si incollano in _SQL Editor → New query_ nella dashboard:

   ```sh
   npm run -s db:sql -- 20261214 | pbcopy    # tutte quelle che iniziano con 20261214
   ```

   Dopo ogni migrazione va aggiornato `src/data/database.types.ts` (`npm run db:types`, o a mano).

## Script

| comando                           | cosa fa                                          |
| --------------------------------- | ------------------------------------------------ |
| `npm run typecheck`               | controllo dei tipi                               |
| `npm run build`                   | typecheck + build di produzione                  |
| `npm run lint` · `npm run format` | ESLint · Prettier                                |
| `npm test`                        | test della logica (nessuna rete)                 |
| `npm run test:rls`                | test di Row Level Security **sul progetto vero** |
| `npm run rls:cleanup`             | cancella eventuali utenti di test rimasti        |

### Test RLS

Creano due utenti temporanei `rls-test+<uuid>@colibri.test` con la secret key ed email già confermata (nessuna email inviata), verificano che il secondo non legga né scriva i dati del primo e li cancellano alla fine, anche se un test fallisce. Girano solo con `npm run test:rls`. La secret key si legge solo da `.env.local`, mai da codice in `src/`.
