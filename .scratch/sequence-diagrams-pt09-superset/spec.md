# PT-09: superset nei diagrammi (serie propagate, recupero su tutti)

Status: ready-for-human

Modifiche da fare in Gaphor per le decisioni del 2026-12-01 sul prototipo di
M-10 (PT-09). Seguono le **convenzioni comuni** di
`.scratch/sequence-diagrams/spec.md`. Per la sequenza PT-09 questa spec
aggiorna D5 di `.scratch/sequence-diagrams-pt09-pt16/spec.md`.

Le firme si incollano una per riga nella scheda Operazioni di Gaphor. Il parser
di Gaphor 3.3.2 le accetta, con tipi, molteplicità e visibilità.

## Decisioni

- **(a) Numero di serie: propagato.** Se il PT cambia il numero di serie di un
  esercizio di un superset, cambia per tutti gli esercizi del superset.
- **(b) Recupero: su tutti.** Il PT può cambiare il recupero di ogni esercizio
  del superset. Non servono modifiche al modello: `AssignedExercise` ha già
  `customRestTime` e la nota su `Superset` dice già che cosa è il recupero di
  ogni esercizio.
- **Settimane trascorse:** la UI le mostra in sola lettura (Nota 2 di PT-09).

### Regole della propagazione (assunte, da confermare)

- **Chi è coinvolto:** gli esercizi della stessa attività della sessione, nella
  stessa settimana.
- **Cosa si propaga:** solo il numero di serie. Peso, ripetizioni e recupero
  restano di ogni esercizio.
- **Serie tolte:** cadono le ultime.
- **Serie aggiunte:** valgono le ripetizioni base nella stessa posizione. Se non
  ci sono, si ripete l'ultima serie.
- **"Ripristina" (7a):** propaga il numero di serie base. Gli altri valori dei
  compagni restano.

La propagazione sta in `Week`, che possiede gli `AssignedExercise`: così il
service non scorre le parti.

## 1. Domain Model, diagramma `TrainingPlan`

- [ ] **`Week`**: aggiungi le operazioni

  ```
  + customize(assignedExercise: AssignedExercise, weight: Weight, reps: Reps[1..*], restTime: Duration)
  + resetCustomization(assignedExercise: AssignedExercise)
  - propagateSets(assignedExercise: AssignedExercise)
  ```

- [ ] **`AssignedExercise`**: aggiungi l'operazione

  ```
  + changeSets(sets: int)
  ```

- [ ] **`TrainingSession`**: aggiungi l'operazione

  ```
  + getExercisesPerformedWith(exercise: Exercise): Exercise[0..*]
  ```

- [ ] **Nota su `Week`**: "customize e resetCustomization agiscono su un
  AssignedExercise della Week, poi chiamano propagateSets. propagateSets porta
  gli altri esercizi dello stesso superset allo stesso numero di serie."
- [ ] **Nota su `AssignedExercise`**: "changeSets non fa nulla se il numero di
  serie effettivo è già sets. Altrimenti toglie le ultime serie o ne aggiunge:
  una serie aggiunta ha le ripetizioni base nella stessa posizione oppure, se
  non ci sono, quelle dell'ultima serie. Salva un override solo se il risultato
  è diverso dal base. Le Reps salvate sono copie."
- [ ] **Nota su `TrainingSession`**: "getExercisesPerformedWith restituisce gli
  altri Exercise foglia dell'attività che contiene exercise. È vuoto se
  l'esercizio non è in un superset."

## 2. Domain Model, diagramma `Exercise`

- [ ] **Nota su `Superset`**: "Gli Exercise di un Superset hanno lo stesso
  numero di serie, cioè il numero di giri."

Oggi il modello non impone questo vincolo. Senza, "Ripristina" darebbe ai
compagni un numero di serie sbagliato.

## 3. Controllers, diagramma `TrainingPlan`

- [ ] **`PlanAssignmentController.customizeAssignedExercise`**: aggiungi la
  molteplicità di `reps` (oggi è `reps: Reps`; nel service è già
  `Reps[1..*]`)

  ```
  + customizeAssignedExercise(assignedExerciseId: UUID, weight: Weight, reps: Reps[1..*], restTime: Duration)
  ```

## 4. Sequenza `PT-09 Personalizzazione`

Cambia solo il ramo `[else]` dell'`alt`, più due note.

- [ ] Allunga verso il basso la lifeline `week:Week` e aggiungi una barra di
  attivazione.
- [ ] Sposta la punta di `customize(weight, reps, restTime)` da
  `assignedExercise` a `week`. Il testo diventa
  `customize(assignedExercise, weight, reps, restTime)`.
- [ ] Dalla barra di `week` disegna un messaggio nuovo verso la barra di
  `assignedExercise`: `customize(weight, reps, restTime)`. I messaggi
  `getReps()` e `getRestTime()` restano lì.
- [ ] Sotto, sulla barra di `week`, aggiungi il Reflexive message
  `propagateSets(assignedExercise)`.
- [ ] Dentro la sua attivazione aggiungi la cornice
  `ref PT-09 Propagazione Serie`.
- [ ] Sposta in basso `update(assignment)`, la sua nota e il bordo dell'`alt`.
  `update` salva già a cascata anche i compagni.
- [ ] **Nota di `isEditable`**: la seconda frase ("La UI mostra solo le
  settimane modificabili, …") diventa "La UI mostra le settimane trascorse in
  sola lettura, ma il service ripete il controllo."
- [ ] **Nota del ripristino (7a)**: "Ripristino (7a): stesso schema con
  resetAssignedExercise(assignedExerciseId, ptId). Il service chiama
  week.resetCustomization(assignedExercise) al posto di customize."

Risultato del ramo `[else]`:

1. `:PlanAssignmentService` → `week`:
   `customize(assignedExercise, weight, reps, restTime)`
   1. `week` → `assignedExercise`: `customize(weight, reps, restTime)`
      1. `assignedExercise` → `exercise`: `getReps()`
      2. ritorno: `baseReps`
      3. `assignedExercise` → `exercise`: `getRestTime()`
      4. ritorno: `baseRestTime`
   2. `week` → `week` (Reflexive message): `propagateSets(assignedExercise)`
      - **`ref PT-09 Propagazione Serie`**, dentro l'attivazione di
        `propagateSets`
2. `:PlanAssignmentService` → `:PlanAssignmentDAO`: `update(assignment)`

## 5. Sequenza nuova `PT-09 Propagazione Serie`

- [ ] Crea il diagramma nello stesso sottopackage di `PT-09 Personalizzazione`.

È il dettaglio di `Week.propagateSets(assignedExercise)`, richiamato con `ref`
dal diagramma precedente. Disegna prima tutte le lifeline, poi le cornici.

**Lifeline:** `week:Week`, `assignedExercise:AssignedExercise`,
`session:TrainingSession`, `other:AssignedExercise`.

1. `week` → `assignedExercise`: `getSets()`
2. ritorno: `sets`
3. `week` → `session`:
   `getExercisesPerformedWith(assignedExercise.getExercise())`
4. ritorno: `exercises`
5. **`loop [per ogni exercise in exercises]`**
   1. `week` → `week` (Reflexive message): `findAssignedExercise(exercise)`
   2. ritorno: `other`
   3. `week` → `other`: `changeSets(sets)`

**Note sul diagramma:**

- "session è assignedExercise.getTrainingSession()."
- "Se l'esercizio non è in un superset, exercises è vuoto e il loop non si
  esegue."
- "other esiste sempre: il costruttore di Week crea un AssignedExercise per ogni
  Exercise del blocco."

## 6. Diagrammi da riesportare

- [ ] `class/TrainingPlan.pdf`
- [ ] `class/Exercise.pdf`
- [ ] `class/_Domain_Model.pdf` (mostra le operazioni di `TrainingSession` e
  `AssignedExercise`)
- [ ] `Controllers/TrainingPlan.pdf`
- [ ] `Sequence_Diagrams/PT_09_Personalizzazione.pdf`
- [ ] `Sequence_Diagrams/PT_09_Propagazione_Serie.pdf` (nuovo)

I diagrammi di Business Logic, DAO e PT-05 non cambiano.

## Da confermare

- [ ] Le regole della propagazione, in particolare le serie aggiunte e
  "Ripristina".
- [ ] **Recupero base nel superset.** PT-04 fa inserire solo il recupero del
  superset, quindi il valore base del passaggio tra gli esercizi è 0 s e si
  cambia solo in PT-09. Se il passaggio va inserito anche nella scheda, cambiano
  PT-04 e il suo mockup, ma non il modello.

## Dopo i diagrammi

Fuori da Gaphor, da fare quando il modello è aggiornato:

- [ ] Controllo del `.gaphor` rispetto a questa spec.
- [ ] PT-09 (`PT-09-personalizzazioneScheda.tex`): Nota 5 sui superset e flusso
  7a.
- [ ] `main.tex`: testo della sequenza PT-09, figura nuova e descrizione di
  `TrainingPlan`.
- [ ] Prototipo `Mockups/PT-09/`: oggi nel superset blocca il numero di serie e
  il recupero degli esercizi non ultimi.
