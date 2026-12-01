// PROTOTIPO USA E GETTA. Stato in memoria, mutabile: ogni azione chiama update() e l'app si ridisegna.
import { createContext, useContext } from "react";
import { notifications } from "@mantine/notifications";
import { type ResetLink, linkStatus, missingRequirements, normalize, userOf } from "./domain";

export type View = "login" | "request" | "sent" | "email" | "reset" | "invalid";
export type ResetError = { missing: string[]; mismatch: boolean };

const initial = () => ({
  view: "login" as View,
  /** Orologio del prototipo, in minuti: la barra lo sposta avanti per far scadere il link. */
  now: 10 * 60,
  email: "",
  /** Link inviato al passo 4; null se l'email non è registrata (flusso 4a). */
  link: null as ResetLink | null,
  password: "",
  confirm: "",
  error: null as ResetError | null,
  /** Passo 10: il messaggio di conferma sta nella pagina di login. */
  changed: false,
});
export const S = { ...initial(), showState: false };
export const reset = () => { Object.assign(S, initial()); };

export const UpdateContext = createContext<(fn?: () => void) => void>(() => {});
export const useUpdate = () => useContext(UpdateContext);

const out = (title: string, message: string) => notifications.show({ title, message, color: "gray" });
const clearPasswords = () => { S.password = ""; S.confirm = ""; S.error = null; };

export const goLogin = () => { clearPasswords(); S.changed = false; S.view = "login"; };
// Passi 1-2.
export const goRequest = () => { clearPasswords(); S.changed = false; S.view = "request"; };
// Passi 4-5 e flusso 4a: il messaggio è lo stesso nei due casi.
export const sendLink = () => {
  S.link = userOf(S.email) ? { email: normalize(S.email), sentAt: S.now, used: false } : null;
  S.view = "sent";
};
// Passo 6: aprire l'email è fuori dall'applicazione, quindi lo fa la barra del prototipo.
export const openEmail = () => {
  if (S.link) { S.changed = false; S.view = "email"; }
  else out("Nessuna email", "L'email non è registrata: il sistema non ha inviato nulla (flusso alternativo 4a).");
};
// Passi 6-7 e flusso 6a.
export const openLink = () => {
  clearPasswords();
  S.view = S.link && linkStatus(S.link, S.now) === "valido" ? "reset" : "invalid";
};
// Passi 8-10 e flusso 9a.
export const submitPassword = () => {
  // IPOTESI: il link si ricontrolla anche qui, perché può scadere con il form aperto. La SRS lo controlla solo al passo 6.
  if (!S.link || linkStatus(S.link, S.now) !== "valido") { clearPasswords(); S.view = "invalid"; return; }
  const missing = missingRequirements(S.password);
  // IPOTESI: due password diverse rientrano nel flusso 9a, che non le nomina.
  const mismatch = S.password !== S.confirm;
  if (missing.length || mismatch) { S.error = { missing, mismatch }; return; }
  S.link.used = true;
  goLogin();
  S.changed = true;
};

export const login = () => out("Accedi", "Il flusso continua dal passo 5 del caso d'uso U-01, che non fa parte di questo prototipo.");
