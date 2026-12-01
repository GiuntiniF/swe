// PROTOTIPO USA E GETTA. Regole di U-01 e utenti d'esempio. Mario Rossi è lo stesso dei prototipi PT-05 e PT-08.

// Il titolo della SRS è ancora "[Nome Applicativo]".
export const APP_NAME = "Nome Applicativo";

export type User = {
  role: "PT" | "Atleta";
  name: string;
  email: string;
  // Il sistema vero confronta le impronte (Note di U-01). Qui la password è in chiaro solo perché è un dato d'esempio.
  password: string;
  /** 6a: l'atleta usa ancora la password temporanea di PT-02. */
  firstAccess?: boolean;
};

const USERS: User[] = [
  { role: "PT", name: "Anna Neri", email: "anna.neri@mail.it", password: "Esempio-PT1" },
  { role: "Atleta", name: "Mario Rossi", email: "mario.rossi@mail.it", password: "Esempio-At1" },
  // Non è tra gli atleti di PT-08: quelli hanno già i dati anagrafici e fisici.
  { role: "Atleta", name: "Paolo Marino", email: "paolo.marino@mail.it", password: "Temp-4821", firstAccess: true },
];

// Passo 5. Null per l'email non registrata e per la password errata: chi chiama non distingue i due casi (Note).
export const verify = (email: string, password: string) =>
  USERS.find((u) => u.email === email.trim().toLowerCase() && u.password === password) ?? null;

export const SCENARIOS: { label: string; email: string; password: string }[] = [
  { label: "PT", email: USERS[0].email, password: USERS[0].password },
  { label: "Atleta", email: USERS[1].email, password: USERS[1].password },
  { label: "Atleta, primo accesso (6a)", email: USERS[2].email, password: USERS[2].password },
  { label: "Email non registrata (5a)", email: "mario.rosi@mail.it", password: USERS[1].password },
  { label: "Password errata (5a)", email: USERS[1].email, password: "sbagliata" },
];
