// PROTOTIPO USA E GETTA. Regole di PT-09 (Nota 1 e Nota 2). Sessioni e carichi come in PT-05, serie/ripetizioni come in PT-04.
import { type Assignment, TODAY, addDays, endOf } from "./domain";

export type Reps = { type: "fixed"; n: number } | { type: "range"; min: number; max: number } | { type: "failure" };
/** lockedRest: negli esercizi di un superset il recupero sta solo sull'ultimo (PT-04). */
export type Row = { id: string; name: string; reps: Reps[]; rest: number; drop?: number; superset?: string; lockedRest?: boolean };
export type Session = { id: string; name: string; focus: string; rows: Row[] };
/** Valori prescritti di un esercizio in una settimana. */
export type Values = { weight: number; reps: Reps[]; rest: number };
/** Nota 1: si salva una personalizzazione solo per i valori diversi dal valore base. */
export type Custom = Partial<Values>;

const F = (sets: number, n: number): Reps[] => Array.from({ length: sets }, () => ({ type: "fixed", n }));
export const SESSIONS: Session[] = [
  { id: "s1", name: "Sessione 1", focus: "Spinta e gambe", rows: [
    { id: "squat", name: "Squat", reps: F(5, 5), rest: 180 },
    { id: "panca", name: "Panca piana", reps: F(4, 6), rest: 150, drop: 0.7 },
    { id: "rematore", name: "Rematore con bilanciere", reps: F(3, 10), rest: 0, superset: "A", lockedRest: true },
    { id: "lento", name: "Lento avanti", reps: F(3, 10), rest: 90, superset: "A" },
  ] },
  { id: "s2", name: "Sessione 2", focus: "Tirata", rows: [
    { id: "stacco", name: "Stacco da terra", reps: F(5, 3), rest: 180 },
    { id: "trazioni", name: "Trazioni zavorrate", reps: F(4, 6), rest: 120 },
  ] },
];
const BASE_LOAD: Record<string, number> = { squat: 100, panca: 80, rematore: 60, lento: 40, stacco: 130, trazioni: 10 };
export const ROWS = SESSIONS.flatMap((s) => s.rows);
export const row = (id: string) => ROWS.find((r) => r.id === id)!;
export const sessionOf = (id: string) => SESSIONS.find((s) => s.rows.some((r) => r.id === id))!;

// ---------- Settimane ----------
/** Nel prototipo tutti i blocchi durano 4 settimane, come in PT-05. */
export const BLOCK_WEEKS = 4;
export const blockOf = (w: number) => Math.ceil(w / BLOCK_WEEKS);
export const blocksOf = (a: Assignment) =>
  Array.from({ length: Math.ceil(a.weeks / BLOCK_WEEKS) }, (_, b) => Array.from({ length: BLOCK_WEEKS }, (_, i) => b * BLOCK_WEEKS + i + 1).filter((w) => w <= a.weeks));
export const weekStart = (a: Assignment, w: number) => addDays(a.start, (w - 1) * 7);
export const weekEnd = (a: Assignment, w: number) => addDays(a.start, w * 7 - 1);
export type WeekState = "past" | "current" | "future";
export const weekState = (a: Assignment, w: number): WeekState => (weekEnd(a, w) < TODAY ? "past" : weekStart(a, w) <= TODAY ? "current" : "future");
/** Nota 2: solo la settimana corrente e le successive, e mai una bozza. */
export const isEditable = (a: Assignment, w: number) => a.status === "confirmed" && weekState(a, w) !== "past";
/** Flusso 4a. */
export const isFinished = (a: Assignment) => TODAY > endOf(a);

// ---------- Valori base e personalizzazioni ----------
export const baseValues = (w: number, ex: string): Values => ({ weight: BASE_LOAD[ex] + Math.floor((w - 1) / 2) * 2.5, reps: row(ex).reps, rest: row(ex).rest });
const sameReps = (a: Reps[], b: Reps[]) => JSON.stringify(a) === JSON.stringify(b);
/** AssignedExercise.customize: tiene solo i valori diversi dal valore base. */
export function customOf(base: Values, v: Values): Custom {
  const c: Custom = {};
  if (v.weight !== base.weight) c.weight = v.weight;
  if (!sameReps(v.reps, base.reps)) c.reps = v.reps;
  if (v.rest !== base.rest) c.rest = v.rest;
  return c;
}
export const key = (a: number, w: number, ex: string) => `${a}|${w}|${ex}`;
export const initialCustoms = (): Record<string, Custom> => ({
  [key(3, 2, "squat")]: { weight: 97.5 },
  [key(3, 3, "stacco")]: { weight: 125, rest: 240 },
  [key(3, 4, "panca")]: { weight: 77.5, reps: F(4, 5) },
  [key(10, 6, "squat")]: { weight: 110 },
  [key(2, 5, "lento")]: { weight: 42.5 },
});

// ---------- Etichette ----------
export const num = (v: number) => v.toLocaleString("it-IT", { maximumFractionDigits: 2 });
export const kgLabel = (v: number) => `${num(v)} kg`;
const repLabel = (r: Reps) => (r.type === "fixed" ? String(r.n) : r.type === "range" ? `${r.min}–${r.max}` : "cedimento");
const uniform = (reps: Reps[]) => reps.every((r) => repLabel(r) === repLabel(reps[0]));
export const setsLabel = (reps: Reps[]) => (uniform(reps) ? `${reps.length} × ${repLabel(reps[0])}` : `${reps.length} serie: ${reps.map(repLabel).join(" · ")}`);
export const restLabel = (r: Row, rest: number) => (r.lockedRest ? "—" : `${rest} s`);
/** Nota 2 di PT-05: la discesa del drop-set segue il carico, anche quando è personalizzato. */
export const dropWeight = (w: number, drop: number) => Math.round(w * drop * 2) / 2;
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// ---------- Form (passi 7-9) ----------
export type RepsDraft = { type: Reps["type"]; n: number | ""; min: number | ""; max: number | "" };
export type Draft = { ex: string; weight: number | ""; sets: number | ""; same: boolean; reps: RepsDraft[]; rest: number | ""; showErrors: boolean };
const rd = (r: Reps): RepsDraft => ({ type: r.type, n: r.type === "fixed" ? r.n : "", min: r.type === "range" ? r.min : "", max: r.type === "range" ? r.max : "" });
export const draftFrom = (ex: string, v: Values): Draft => ({ ex, weight: v.weight, sets: v.reps.length, same: uniform(v.reps), reps: v.reps.map(rd), rest: v.rest, showErrors: false });
export function resizeReps(d: Draft) {
  const n = typeof d.sets === "number" && d.sets > 0 ? Math.min(d.sets, 12) : d.reps.length;
  while (d.reps.length < n) d.reps.push({ ...d.reps[d.reps.length - 1] });
  d.reps.length = n;
}
function repsError(r: RepsDraft) {
  if (r.type === "fixed") return r.n === "" || r.n < 1 ? "Inserisci le ripetizioni" : null;
  if (r.type === "range") {
    if (r.min === "" || r.max === "") return "Inserisci minimo e massimo";
    if (r.min < 1 || r.max <= r.min) return "Il massimo deve essere maggiore del minimo";
  }
  return null;
}
export function validate(d: Draft) {
  const e: Record<string, string> = {};
  if (d.weight === "" || d.weight < 0) e.weight = "Inserisci il peso";
  if (d.sets === "" || d.sets < 1 || d.sets > 12) e.sets = "Da 1 a 12";
  if (d.rest === "" || d.rest < 0) e.rest = "Inserisci il recupero";
  (d.same ? d.reps.slice(0, 1) : d.reps).forEach((r, i) => { const m = repsError(r); if (m) e[`reps${i}`] = m; });
  return e;
}
const toReps = (r: RepsDraft): Reps =>
  r.type === "fixed" ? { type: "fixed", n: r.n as number } : r.type === "range" ? { type: "range", min: r.min as number, max: r.max as number } : { type: "failure" };
export const valuesFrom = (d: Draft): Values => ({
  weight: d.weight as number, rest: d.rest as number,
  reps: d.same ? Array.from({ length: d.sets as number }, () => toReps(d.reps[0])) : d.reps.map(toReps),
});
