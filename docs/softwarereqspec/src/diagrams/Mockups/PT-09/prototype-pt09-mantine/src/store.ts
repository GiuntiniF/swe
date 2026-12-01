// PROTOTIPO USA E GETTA. Stato in memoria, mutabile: ogni azione chiama update() e l'app si ridisegna.
import { createContext, useContext } from "react";
import { notifications } from "@mantine/notifications";
import { type Assignment, type Athlete, athlete, fullName } from "./domain";
import { type Custom, type Draft, type Values, ROWS, baseValues, customOf, draftFrom, initialCustoms, isEditable, key, row, validate, valuesFrom } from "./training";

// Stessi nomi di PT-05 e PT-08: aView per la pagina, bTab per la tab del dettaglio atleta.
export type Ui = { aView: "list" | "detail" | "assignment" | "week" | "form"; selected: string | null; bTab: string; highlight: string | null };
// Passo 1: PT-09 parte dal dettaglio di un atleta.
export const initUi = (): Ui => ({ aView: "detail", selected: "rossi", bTab: "schede", highlight: null });

export const S = {
  /** Serve ad AthleteList.tsx, uguale a quello di PT-08. */
  empty: false,
  ui: initUi(),
  assignmentId: null as number | null,
  week: 1,
  draft: null as Draft | null,
  customs: initialCustoms(),
  /** Ultima email all'atleta (passo 11), solo per il pannello "Stato". */
  lastMail: null as string | null,
  showState: false,
};
export function reset() { S.ui = initUi(); S.assignmentId = null; S.week = 1; S.draft = null; S.customs = initialCustoms(); S.lastMail = null; }

export const UpdateContext = createContext<(fn?: () => void) => void>(() => {});
export const useUpdate = () => useContext(UpdateContext);
/** AthleteDetail.tsx è identico a quello di PT-08 e chiama personalize() senza update(): l'app registra qui il ridisegno. */
export const redraw = { run: () => {} };

export const currentAthlete = () => athlete(S.ui.selected!);
export const assignment = () => currentAthlete().assignments.find((a) => a.id === S.assignmentId)!;
export const custom = (w: number, ex: string): Custom => S.customs[key(S.assignmentId!, w, ex)] ?? {};
/** Nota 1: per ciascun valore la personalizzazione, se presente, altrimenti il valore base. */
export const values = (w: number, ex: string): Values => ({ ...baseValues(w, ex), ...custom(w, ex) });
export const isCustom = (w: number, ex: string) => Object.keys(custom(w, ex)).length > 0;
export const customCount = (w: number) => ROWS.filter((r) => isCustom(w, r.id)).length;

export const openAthlete = (id: string) => { S.ui.selected = id; S.ui.aView = "detail"; S.ui.bTab = "schede"; };
export const backToList = () => { S.draft = null; S.ui.aView = "list"; };
export const backToAthlete = () => { S.draft = null; S.ui.aView = "detail"; S.ui.bTab = "schede"; };
export const openAssignment = () => { S.draft = null; S.ui.highlight = null; S.ui.aView = "assignment"; };
export const openWeek = (w: number) => { S.draft = null; S.ui.highlight = null; S.week = w; S.ui.aView = "week"; };
export function openForm(ex: string) {
  if (!isEditable(assignment(), S.week)) return;
  S.draft = draftFrom(ex, values(S.week, ex));
  S.ui.aView = "form";
}
/** Se i valori sono uguali a quelli mostrati, "Salva" è disattivato. I dati non validi si segnalano al salvataggio. */
export function isDirty() {
  const d = S.draft!;
  return Object.keys(validate(d)).length > 0 || Object.keys(customOf(values(S.week, d.ex), valuesFrom(d))).length > 0;
}
const toWeek = (ex: string) => { S.draft = null; S.ui.highlight = ex; S.ui.aView = "week"; };
// Passi 9-11.
export function save() {
  const d = S.draft!;
  d.showErrors = true;
  if (Object.keys(validate(d)).length) return;
  const c = customOf(baseValues(S.week, d.ex), valuesFrom(d));
  const k = key(S.assignmentId!, S.week, d.ex);
  if (Object.keys(c).length) S.customs[k] = c;
  else delete S.customs[k];
  const a = currentAthlete();
  S.lastMail = `${a.email} · ${row(d.ex).name}, week ${S.week}`;
  toWeek(d.ex);
  notifications.show({ title: "Modifica salvata", message: `${row(d.ex).name}, week ${S.week}. Abbiamo avvisato ${fullName(a)} con un'email.`, color: "green" });
}
// Flusso 7a: cancella le personalizzazioni e torna al passo 5. Il flusso non passa dal passo 11, quindi niente email.
export function restore() {
  const d = S.draft!;
  delete S.customs[key(S.assignmentId!, S.week, d.ex)];
  toWeek(d.ex);
  notifications.show({ title: "Valori base ripristinati", message: `${row(d.ex).name}, week ${S.week}.`, color: "green" });
}

const out = (title: string, message: string) => notifications.show({ title, message, color: "gray" });
// Passi 2-3: il PT preme su una scheda dell'elenco.
export function personalize(_a: Athlete, s: Assignment) { S.assignmentId = s.id; openAssignment(); redraw.run(); }
// Passaggi verso altri casi d'uso, come in PT-08.
export const assignNew = (a: Athlete) =>
  out("Assegna nuova Scheda", `Per ${fullName(a)} il flusso continua dal passo 3 del caso d'uso PT-05 (vedi il prototipo PT-05).`);
export const resumeDraft = (a: Athlete, s: Assignment) =>
  out("Riprendi la bozza", `"${s.plan}" di ${fullName(a)} non è personalizzabile: è una bozza. Il flusso continua dal flusso alternativo 2a del caso d'uso PT-05.`);
export const discardDraft = (a: Athlete, s: Assignment) =>
  out("Scarta la bozza", `"${s.plan}" di ${fullName(a)}: il flusso continua dal flusso alternativo 2b del caso d'uso PT-05.`);
export const terminate = (a: Athlete) =>
  out("Termina Rapporto", `Con ${fullName(a)} il flusso continua dal passo 3 del caso d'uso PT-17: il sistema chiede conferma.`);
