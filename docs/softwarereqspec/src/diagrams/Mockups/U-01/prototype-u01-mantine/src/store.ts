// PROTOTIPO USA E GETTA. Stato in memoria, mutabile: ogni azione chiama update() e l'app si ridisegna.
import { createContext, useContext } from "react";
import { notifications } from "@mantine/notifications";
import { type User, verify } from "./domain";

const initForm = () => ({ email: "", password: "", error: false, user: null as User | null });

export const S = { ...initForm(), showState: false };

export const UpdateContext = createContext<(fn?: () => void) => void>(() => {});
export const useUpdate = () => useContext(UpdateContext);

export const fill = (email: string, password: string) => { Object.assign(S, initForm(), { email, password }); };
export const reset = () => fill("", "");

const out = (title: string, message: string) => notifications.show({ title, message, color: "gray" });

// Passi 4-6. Anche i campi vuoti portano a 5a: la SRS prevede un solo messaggio di errore.
export function login() {
  const u = verify(S.email, S.password);
  if (!u) { // 5a: il flusso riprende dal passo 2. L'email resta, la password va reinserita.
    Object.assign(S, { password: "", error: true, user: null });
    return;
  }
  Object.assign(S, initForm(), { user: u });
  if (u.firstAccess) out("Primo accesso", `L'utente ${u.name} è autenticato: il flusso continua dal caso d'uso A-01 (Completamento Profilo).`);
  else out("Accesso eseguito", `L'utente ${u.name} è autenticato: il sistema lo indirizza all'${u.role === "PT" ? "Area PT" : "Area Atleta"}.`);
}

// Passo 1 di U-02: il sistema mostra il form dell'email (passo 2).
export const forgotPassword = () =>
  out("Password dimenticata?", "Il flusso continua dal passo 2 del caso d'uso U-02 (Recupero Password).");
