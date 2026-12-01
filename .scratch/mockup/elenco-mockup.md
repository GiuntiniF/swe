# Elenco dei mockup dell'interfaccia

Stato verificato il 2026-12-01.

Legenda:

- `[x]` presente: gli screenshot sono nel repo e la SRS li include (`docs/softwarereqspec/src/part/main.tex`, sezione *Mockup dell'interfaccia*).
- `[~]` parziale: esiste il prototipo Mantine, ma la SRS non ha gli screenshot, oppure il prototipo non copre tutta la voce.
- `[ ]` mancante.

Cartella dei mockup: `docs/softwarereqspec/src/diagrams/Mockups/<caso d'uso>/`.
Stile per i nuovi mockup: prototipo Mantine nello stile di PT-05 (variante A, dettaglio atleta a tab), in una sola versione.

## Riepilogo

| ID | Maschera | Casi d'uso | Stato | Dove |
|----|----------|------------|-------|------|
| M-01 | Login | U-01 | presente | `Mockups/U-01/screens/u01-01…02` |
| M-02 | Recupero password | U-02 | mancante | — |
| M-03 | Elenco atleti | PT-08 | presente | `Mockups/PT-08/screens/pt08-01…02` |
| M-04 | Dettaglio atleta | PT-08, PT-17 | presente (PT-17 parziale) | `Mockups/PT-05/screens/pt05-01-dettaglio-atleta.png` |
| M-05 | Wizard, passo 1: scelta della scheda | PT-05 | presente | `Mockups/PT-05/screens/pt05-02-scelta-scheda.png` |
| M-06 | Wizard, passo 2: date | PT-05 | presente | `Mockups/PT-05/screens/pt05-03-date-sovrapposizione.png` |
| M-07 | Wizard, passo 3: carichi | PT-05 | presente | `Mockups/PT-05/screens/pt05-04-form-carichi.png`, `pt05-05-carichi-mancanti.png` |
| M-08 | Conferma dell'assegnazione | PT-05 | presente | `Mockups/PT-05/screens/pt05-06-conferma.png` |
| M-09 | Configurazione della scheda | PT-04 | **presente** (la lista originale lo dava per mancante) | `Mockups/PT-04/screens/pt04-01…07` |
| M-10 | Personalizzazione di una scheda assegnata | PT-09 | mancante | — |
| M-11 | Richieste e appuntamenti del PT | PT-06, PT-07 | mancante | — |
| M-12 | Completamento e modifica del profilo | A-01, A-04 | mancante | — |
| M-13 | Schede assegnate all'atleta | A-03 | mancante | — |
| M-14 | Richiesta di appuntamento | A-02 | mancante | — |

**Presenti:** M-01, M-03…M-09 (8). **Parziali:** nessuno. **Da fare:** M-02, M-10, M-11, M-12, M-13, M-14 (6).

---

## 1. Maschere comuni di accesso

- [x] **M-01: Login (`U-01`)**
  - Presente: `Mockups/U-01/screens/u01-01-login.png` (passi 1-4) e `u01-02-credenziali-non-valide.png` (flusso alternativo 5a), nella SRS come figure `fig:mockupU01Login` e `fig:mockupU01Errore`, dal prototipo `Mockups/U-01/prototype-u01-mantine/`.
  - Form con email e password, pulsante "Accedi" e link "Password dimenticata?".
  - Dalla SRS: un solo messaggio di errore "Email o password non validi" (flusso 5a). Al primo accesso l'atleta va ad A-01 (flusso 6a, vedi M-12).
- [ ] **M-02: Recupero password (`U-02`)**
  - Form dell'email con pulsante "Invia" e messaggio di conferma dell'invio, sempre uguale anche se l'email non è registrata (flusso 4a).
  - Form della nuova password (inserimento e conferma) con pulsante "Reimposta Password".
  - Dalla SRS: errore "Link non valido o scaduto" (flusso 6a, il link vale un'ora). Errore "Controllare i dati inseriti" con i requisiti della password (flusso 9a).

---

## 2. Area del Personal Trainer

### Elenco e dettaglio degli atleti

- [x] **M-03: Elenco atleti (`PT-08`)**
  - Presente: `Mockups/PT-08/screens/pt08-01-elenco-atleti.png` e `pt08-02-nessun-atleta.png` (SRS, figure `fig:mockupPT08Elenco` e `fig:mockupPT08Vuoto`), dal prototipo `Mockups/PT-08/prototype-pt08-mantine/`. È una tabella con cognome, nome ed email in ordine per cognome. Ha anche lo stato vuoto "Nessun atleta registrato".
  - Da decidere: la lista originale chiede barra di ricerca, ordinamento per email e per stato del rapporto e pulsante "+ Registra Nuovo Atleta" (`PT-02`). La SRS non li prevede. PT-08 ordina solo per cognome. Per PT-17 un atleta con rapporto terminato non è più nell'elenco, quindi una colonna "stato del rapporto" non serve. Il pulsante per PT-02 va aggiunto solo se si fa anche il mockup di PT-02.
- [x] **M-04: Dettaglio atleta (`PT-08`, `PT-17`)**
  - Presente: `Mockups/PT-05/screens/pt05-01-dettaglio-atleta.png` (SRS, figura `fig:mockupPT05Dettaglio`). Nella SRS ci sono anche le tre tab del prototipo PT-08: `Mockups/PT-08/screens/pt08-03…05` (passo 4).
  - Contenuto: dati anagrafici e fisici, schede assegnate con bozze ("Riprendi" / "Scarta la bozza"), "Assegna nuova Scheda", "Termina Rapporto".
  - Parziale per PT-17: il pulsante "Termina Rapporto" c'è, ma la finestra di conferma (passo 3, con l'avviso che l'operazione non è reversibile, e i pulsanti "Conferma" / "Annulla") non ha un mockup.

### Wizard di assegnazione della scheda (`PT-05`)

- [x] **M-05: Passo 1, scelta della scheda (`PT-05`)**
  - Presente: `Mockups/PT-05/screens/pt05-02-scelta-scheda.png` (passi 3 e 4, flusso alternativo 4b).
- [x] **M-06: Passo 2, date (`PT-05`)**
  - Presente: `Mockups/PT-05/screens/pt05-03-date-sovrapposizione.png` (passi 5 e 6, flusso alternativo 6a).
- [x] **M-07: Passo 3, form dei carichi (`PT-05`)**
  - Presente: `Mockups/PT-05/screens/pt05-04-form-carichi.png` (passi 7 e 8) e `pt05-05-carichi-mancanti.png` (flusso alternativo 9a).
- [x] **M-08: Conferma dell'assegnazione (`PT-05`)**
  - Presente: `Mockups/PT-05/screens/pt05-06-conferma.png` (passi 10 e 11).

Esistono anche versioni più vecchie di PT-05, non usate nella SRS: i mockup PlantUML Salt (`Mockups/PT-05/0*.puml` / `.pdf`) e il prototipo shadcn (`prototype-pt05-shadcn.html`).

### Configurazione e personalizzazione delle schede

- [x] **M-09: Configurazione della scheda (`PT-04`)**
  - Presente, anche se la lista originale lo dava per mancante: prototipo `Mockups/PT-04/prototype-pt04-mantine/` e 7 screenshot nella SRS:
    - `pt04-01-blocchi.png`: elenco dei blocchi mensili (passi 1 e 2);
    - `pt04-02-sessione.png`: dettaglio di una sessione (passi 3 e 4);
    - `pt04-03-catalogo.png`: catalogo degli esercizi (passi 5, 6 e 7);
    - `pt04-04-form-superset.png`: form dell'esercizio con superset (passi 8, 9 e 10, variazione 9a);
    - `pt04-05-rimozione-superset.png`: rimozione in un superset (flusso alternativo 5c);
    - `pt04-06-nuovo-blocco.png`: durata di un nuovo blocco (flusso alternativo 2a);
    - `pt04-07-sola-lettura.png`: scheda assegnata in sola lettura (flusso alternativo 1a).
- [ ] **M-10: Personalizzazione di una scheda assegnata (`PT-09`)**
  - Dettaglio dell'assegnazione con l'elenco delle settimane. La settimana corrente è evidenziata e le settimane con personalizzazioni sono segnalate.
  - Sessioni della settimana scelta. Sono modificabili solo la settimana corrente e le successive (Nota 2).
  - Form dell'esercizio: peso, serie/ripetizioni, recupero (s), pulsante "Salva". Se l'esercizio è personalizzato, c'è il pulsante "Ripristina" (flusso 7a; la SRS lo chiama "Ripristina", non "Ripristina valori base").
  - Messaggio "Scheda terminata: non ci sono settimane modificabili" (flusso 4a).
  - Si parte dal dettaglio atleta (M-04, flusso 5a di PT-08). Conviene estendere il prototipo PT-05/PT-08.

### Appuntamenti del PT

- [ ] **M-11: Richieste e appuntamenti (`PT-06`, `PT-07`)**
  - Elenco diviso per stato: confermati, in attesa, rifiutati (PT-07). Stato vuoto "Nessun appuntamento".
  - Dettaglio della richiesta: atleta, palestra, data, ora, motivazione. Pulsanti "Conferma Richiesta" e "Rifiuta Richiesta" (PT-06).
  - Form del rifiuto con la motivazione e il pulsante "Conferma Rifiuto". La lista originale dice "motivazione obbligatoria": la SRS non lo dice. Da decidere se renderla obbligatoria (e allora aggiornare PT-06).

---

## 3. Area dell'atleta

- [ ] **M-12: Completamento e modifica del profilo (`A-01`, `A-04`)**
  - A-01: un solo form con la nuova password, data di nascita, altezza e peso, e il pulsante "Completa Registrazione". Errore "Controllare i dati inseriti" con i campi non validi (flusso 5a).
  - A-04: pagina del profilo con i dati correnti e il pulsante "Modifica Dati". Form con data di nascita, altezza e peso e il pulsante "Salva Modifiche". Messaggio di conferma ed errore "Dati inseriti non validi" (flusso 7a).
  - Differenza con la lista originale: la lista nomina solo altezza e peso. La SRS chiede anche la data di nascita.
- [ ] **M-13: Schede assegnate (`A-03`)**
  - Elenco delle schede assegnate (nome, periodo di validità, stato). Solo le assegnazioni confermate, mai le bozze. Stato vuoto "Nessuna scheda di allenamento assegnata".
  - Dettaglio della scheda con l'elenco delle settimane. La settimana corrente è evidenziata. Si possono aprire anche le settimane trascorse.
  - Sessioni della settimana con esercizi, peso, serie/ripetizioni e recupero. Mostra la personalizzazione di PT-09 se c'è, se no il valore base. Tutto in sola lettura.
  - Differenza con la lista originale: la lista parla della sola "scheda attiva" e degli "esercizi del giorno". A-03 mostra tutte le schede e ragiona per settimane e sessioni, non per giorni. Versione mobile/responsive come da lista.
- [ ] **M-14: Richiesta di appuntamento (`A-02`)**
  - Si parte dalla pagina degli appuntamenti dell'atleta (A-05) con il pulsante "Richiedi Appuntamento".
  - Form: palestra (solo quelle a cui l'atleta è iscritto, preselezionata se è una sola), data, ora, motivazione, pulsante "Invia Richiesta".
  - Errore "C'è già una richiesta di appuntamento in attesa di risposta." (flusso 6a).
  - Senza PT (rapporto terminato con PT-17) il pulsante non c'è.

---

## Casi d'uso senza mockup previsto in questa lista

La lista non copre questi casi d'uso della SRS. Sono elencati per decidere se servono:

- PT-01 Registrazione PT, PT-02 Registrazione nuovo atleta (nella lista c'è solo il pulsante in M-03);
- PT-03 Creazione nuova scheda, PT-10 Modifica scheda, PT-11 Cancellazione scheda, PT-16 Duplicazione scheda;
- PT-12 Registrazione palestra, PT-13 Associazione a una palestra, PT-14 Visualizzazione palestre, PT-15 Cessazione rapporto con una palestra;
- A-05 Visualizzazione appuntamenti (è la pagina di partenza di M-14), A-06 Visualizzazione palestre.
