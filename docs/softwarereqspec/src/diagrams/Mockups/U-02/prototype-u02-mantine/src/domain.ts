// PROTOTIPO USA E GETTA. Regole di U-02 e dati d'esempio (gli stessi utenti dei prototipi PT-05 e PT-08).

/** Nota di U-02: il link vale un'ora dalla richiesta. */
export const LINK_MINUTES = 60;

const USERS = [
  { name: "Mario Rossi", email: "mario.rossi@mail.it" },
  { name: "Giulia Bianchi", email: "giulia.bianchi@mail.it" },
];
export const normalize = (email: string) => email.trim().toLowerCase();
export const userOf = (email: string) => USERS.find((u) => u.email === normalize(email));

/** Il link inviato per email. `sentAt` è in minuti sull'orologio del prototipo. */
export type ResetLink = { email: string; sentAt: number; used: boolean };
export type LinkStatus = "valido" | "scaduto" | "già usato";
export const linkStatus = (l: ResetLink, now: number): LinkStatus =>
  l.used ? "già usato" : now - l.sentAt > LINK_MINUTES ? "scaduto" : "valido";

// IPOTESI: la SRS parla di "requisiti minimi di lunghezza e composizione" ma non dice quali sono.
const REQUIREMENTS: { text: string; ok: (p: string) => boolean }[] = [
  { text: "almeno 8 caratteri", ok: (p) => p.length >= 8 },
  { text: "almeno una lettera maiuscola", ok: (p) => /\p{Lu}/u.test(p) },
  { text: "almeno una lettera minuscola", ok: (p) => /\p{Ll}/u.test(p) },
  { text: "almeno un numero", ok: (p) => /\d/.test(p) },
];
export const REQUIREMENTS_TEXT = "Almeno 8 caratteri, con una lettera maiuscola, una lettera minuscola e un numero.";
export const missingRequirements = (p: string) => REQUIREMENTS.filter((r) => !r.ok(p)).map((r) => r.text);

export const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
