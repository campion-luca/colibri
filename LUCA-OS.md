# Luca OS

Trasformazione di Procolibrì in un gestionale personale a moduli, per un solo utente. Sopra le decisioni prese, sotto la specifica. In caso di conflitto valgono le decisioni.

## Decisioni (14 dicembre 2026)

1. **Codice del gioco** (XP, rank, stemmi, strike, suoni): tolto subito nella fase 1, niente flag. Resta in `main` e nella storia git.
2. **Font**: `@fontsource-variable/newsreader` e `@fontsource-variable/inter`, al posto dei due di Colibrì.
3. **PWA**: manifest e icone scritti a mano, nessun service worker. L'app si installa, ma senza rete non si apre.
4. **Task esistenti**: in "Vita personale", tranne quelle indicate come Lavoro.
5. **Urgenza delle voci importate**: "media"; "bassa" per quelle "in sospeso", che vanno in "Vita personale".
6. **Idee e voci già completate**: non si importano, restano in archivio nelle vecchie tabelle.
7. **Ricorrenti a giorni fissi**: una volta a settimana → ogni 7 giorni, una al mese → ogni 30. Le altre si decidono guardando l'elenco.
8. **Routine di ogni giorno**: nel calendario compaiono solo su oggi.
9. **Macro-argomento**: facoltativo, con bollino grigio se manca.
10. **Budget**: entrate e variabili legate al mese. Le fisse valgono da un mese in poi: cambiarle non altera i mesi passati.
11. **Acquisti spuntati**: la spesa non entra da sola nelle variabili, si aggiunge a mano.
12. **Tabelle del gioco**: intatte fino alla fase 8. Poi esportazione e, solo con conferma esplicita, eliminazione di `events`, `day_history`, `pauses`, `push_subscriptions`, `notif_sent` e delle colonne XP. `items` e `ideas` restano come archivio.
13. **Senza rete**: spunte, aggiunte, "Fatto" e "Ricomprato" vanno in coda e partono al ritorno della connessione, se l'app è già aperta. "Salva" richiede la rete: se fallisce si resta in modifica, senza perdere niente.

## Database

Tabelle in `supabase/migrations/20261214160000_luca_os.sql`, commentate. In breve:

- `todos`: `list` è `work` · `shopping` · `personal`, `urgency` è `high` · `medium` · `low`, `done_on` vuoto = aperta.
- `budget_entries`: entrate, fisse e variabili insieme. Una voce vale nei mesi da `first_month` a `last_month`; per le fisse `last_month` vuoto = ancora attiva.
- `supplies`, `routines`: salvano quantità o data dell'ultimo aggiornamento, il resto si calcola. `routines.last_done` vuoto = mai fatta, quindi da fare oggi.
- `timings`, `timing_sets`, `timing_set_items`: misure, combinazioni e quali misure contiene ciascuna.
- `topics`: macro-argomenti. Eliminandone uno, scorte e routine restano senza argomento.
- `profiles.hide_done_after_days`: "Nascondi dopo", vuoto = Mai.
- Importi e prezzi si salvano con i centesimi e si mostrano senza decimali.
- "Salva" passa dalle funzioni `save_*`: tutto o niente, con i permessi di chi è entrato.

## Regole di lavoro

- Branch `luca-os`, un commit per fase. A fine fase typecheck e build, elenco dei file, cosa provare a mano, poi ci si ferma fino all'ok.
- Nessuna nuova dipendenza senza chiedere.
- Solo migration SQL versionate. Niente di distruttivo (drop di tabelle o colonne, delete di dati) senza conferma esplicita.
- Ogni tabella nuova ha `user_id`, RLS attiva e policy "solo il proprietario legge e scrive".
- Interfaccia in italiano. Importi in euro senza decimali (`1.800 €`), date brevi con giorno della settimana e mese (`ven 4 dic`).

## Fasi

1. Struttura: tema, menù laterale e barra mobile, registro dei moduli, pagine vuote, manifest e icone.
2. Database: migration, tipi TypeScript, migrazione dei dati esistenti.
3. To do.
4. Budget, con la modalità Modifica (riusata negli altri moduli).
5. Macro-argomenti, Scorte, Routine.
6. Calendario e Home.
7. Tempi.
8. Impostazioni e pulizia di quello che resta di Procolibrì. Le tabelle del gioco si eliminano dopo la pubblicazione di Luca OS, perché fino ad allora le usa la vecchia app.

## Aspetto

- Sfondo dell'app nero `#0B0B0B`. I moduli sono schede avorio `#EDE8DC`, angoli 16px, testo `#161512`.
- Testo secondario sulle schede `#5F5B51`, testo secondario sul nero `#A8A498`, linee divisorie `#D3CDBD`, giorno selezionato nel calendario `#DDD6C4`.
- Titoli di pagina e saluto in serif (Newsreader), tutto il resto in Inter.
- Nessun altro colore d'accento oltre a quelli dei simboli del calendario.
- Funzionale prima che bello: niente animazioni decorative.

## Struttura

- **Desktop**: menù laterale fisso a sinistra con Home, To do, Budget, Scorte, Routine, Tempi, Calendario, Impostazioni. La voce attiva è avorio pieno.
- **Mobile**: stesse sezioni, con barra in basso e schede impilate. Il dettaglio si rifinisce dopo: per ora basta che sia usabile.
- Ogni modulo vive nella sua cartella (componenti, logica, tipi, query) ed è registrato in un elenco unico da cui menù e home leggono. Aggiungere un modulo non richiede modifiche sparse.

## Home

- Saluto "Buongiorno, Luca" dalle 5:00 alle 17:59, "Buonasera, Luca" nel resto. Sotto, la data di oggi per esteso.
- Scheda **Budget**: disponibile del mese, barra di avanzamento, entrate, fisse, variabili, pulsante "Apri".
- Scheda **To do**: le tre liste affiancate con le voci aperte, spuntabili direttamente.
- Scheda **Calendario** del mese con accanto il dettaglio del giorno selezionato.
- Il modulo Tempi **non** compare in home.

## Moduli

### To do

- Tre liste fisse: **Lavoro**, **Da comprare**, **Vita personale**.
- Campi: titolo, lista, **urgenza obbligatoria** (alta, media, bassa), **scadenza facoltativa**, prezzo facoltativo (solo "Da comprare").
- Senza urgenza la voce non si salva e compare un messaggio accanto al campo.
- Ogni lista è ordinata per urgenza. La scadenza si mostra come `entro ven 4 dic`.
- "Da comprare" mostra il totale dei prezzi delle voci aperte.
- Le voci completate **restano barrate** in fondo alla lista. Si salva la data di completamento, per l'impostazione "Nascondi dopo" (default "Mai").
- Aggiunta, spunta ed eliminazione sono dirette, senza modalità modifica.

### Budget

- Entrate del mese, spese fisse (ricorrenti ogni mese), spese variabili (del mese).
- Calcola: uscite, disponibile, e "disponibile dopo gli acquisti in lista" (disponibile meno il totale delle voci aperte di "Da comprare").

### Scorte

- Campi: nome, confezione, quantità rimasta, consumo al giorno, unità, macro-argomento.
- La quantità rimasta cala da sola: si salvano quantità e data dell'ultimo aggiornamento, e il rimasto di oggi è `rimasto - consumo × giorni trascorsi`.
- Mostra giorni rimasti, data in cui finisce e una barra rimasto/confezione.
- Pulsante **"Ricomprato"**: riporta il rimasto alla confezione piena con data di oggi.
- Esempio: confezione 800 g, consumo 200 g al giorno → dura 4 giorni.

### Routine

- Campi: nome, ogni quanti giorni, data dell'ultima volta fatta, macro-argomento.
- Prossima data = ultima volta + intervallo. Se è passata, la routine risulta "in ritardo" e compare su oggi.
- Pulsante **"Fatto"**: imposta l'ultima volta a oggi, e le date successive si spostano di conseguenza.

### Macro-argomenti

- Tabella a parte con nome e colore, modificabile dalle Impostazioni.
- Valori iniziali: **Igiene** blu `#1E6FD0`, **Cibo** rosa `#E0568F`.

### Tempi

- Misure singole: nome e minuti (es. "Uscire con la macchina", 12).
- Combinazioni con un nome, che sommano le misure scelte e mostrano il totale (es. "Palestra, escluso l'allenamento" = macchina + spogliatoio + rientro).

### Calendario

Vista mensile con navigazione tra i mesi. In ogni giorno:

- **Trattino nero** sotto il numero: impegno dal calendario iPhone.
- **Quadratino**: to do in scadenza quel giorno, colorato per urgenza: alta rosso `#C62828`, media arancione `#E07B00`, bassa verde `#3B8A2E`.
- **Bollino tondo**: routine prevista o scorta che finisce quel giorno, nel colore del suo macro-argomento.
- Oggi ha il numero cerchiato in nero. Oltre 4 simboli in un giorno mostra "+n".
- Clic su un giorno: pannello con l'elenco di quel giorno, impegni iPhone in cima.
- Legenda: "iPhone", "To do", più i macro-argomenti.
- In home c'è la versione compatta (solo simboli); nella pagina Calendario le celle sono più grandi e mostrano anche le prime tre voci scritte.

### Impostazioni

- Macro-argomenti (nome e colore).
- "Nascondi le to do completate dopo": Mai, 2 settimane, 1 mese, 3 mesi.
- Uno spazio riservato "Calendario Apple" con la sola scritta "Non ancora collegato".

## Modalità Modifica

Vale per **Budget, Scorte, Routine e Tempi**:

- La pagina si apre in sola lettura, con righe di testo pulite.
- In alto a destra c'è **"Modifica"**: le righe diventano campi, compaiono le × per eliminare e i pulsanti per aggiungere, e il pulsante diventa **"Salva"**.
- "Salva" scrive tutto su Supabase in un colpo e torna alla sola lettura. Accanto c'è **"Annulla"**, che scarta le modifiche.
- Cambiando sezione con modifiche non salvate, l'app chiede conferma.
- "Ricomprato" e "Fatto" restano visibili in sola lettura e salvano subito.

## Fuori dal perimetro, per ora

- **Calendario Apple / iCloud**: non si collega. Il calendario è pronto a ricevere eventi esterni (titolo, inizio, fine, giorno intero) da una sorgente unica, che per ora restituisce un elenco vuoto.
- Notifiche push.
- Qualsiasi funzione di AI.

## Quando è finito

- Ogni dato inserito è ancora lì dopo un ricaricamento e da un altro dispositivo.
- Cambiando il consumo di una scorta o la frequenza di una routine, i simboli nel calendario si spostano.
- Spuntando una voce di "Da comprare" cambiano il totale della lista e il "dopo gli acquisti" del budget.
- Typecheck e build passano senza errori, e l'app si installa come PWA.
