// PROTOTIPO USA E GETTA. U-02 nello stile scelto per PT-05: una pagina per passo. Domanda: che aspetto ha il recupero password?
// La barra in basso serve solo al prototipo: ha l'attributo data-prototype-bar, così gli screenshot la possono nascondere.
import { useReducer } from "react";
import { Box, Code, Group, Paper, Text, UnstyledButton } from "@mantine/core";
import { IconBarbell } from "@tabler/icons-react";
import { LINK_MINUTES, clock, linkStatus, userOf } from "./domain";
import { S, type View, UpdateContext, openEmail, reset, useUpdate } from "./store";
import { Email, Invalid, Login, Request, Reset, Sent } from "./pages";

const PAGES: Record<View, { step: string; Page: React.ComponentType }> = {
  login: { step: "login (passi 1 e 10)", Page: Login },
  request: { step: "form dell'email (passi 2 e 3)", Page: Request },
  sent: { step: "conferma dell'invio (passo 5, flusso 4a)", Page: Sent },
  email: { step: "email ricevuta, fuori dall'applicazione (passo 6)", Page: Email },
  reset: { step: "form della nuova password (passi 7 e 8, flusso 9a)", Page: Reset },
  invalid: { step: "link non valido o scaduto (flussi 6a e 9b)", Page: Invalid },
};

// Le password non compaiono mai nello stato mostrato.
function stateDump() {
  const l = S.link;
  const email = S.email.trim();
  return [
    `Vista: ${PAGES[S.view].step}`,
    `Ora: ${clock(S.now)}`,
    "",
    `Email inserita: ${email ? `${email} (${userOf(email) ? "registrata" : "non registrata"})` : "—"}`,
    `Link: ${l ? `inviato a ${l.email} alle ${clock(l.sentAt)}, vale fino alle ${clock(l.sentAt + LINK_MINUTES)} · ${linkStatus(l, S.now)}` : "nessuno"}`,
    `Errore 9a: ${S.error ? [...S.error.missing, ...(S.error.mismatch ? ["le due password non coincidono"] : [])].join(", ") : "—"}`,
    `Password appena reimpostata: ${S.changed ? "sì" : "no"}`,
    "",
    "Email registrate: mario.rossi@mail.it, giulia.bianchi@mail.it",
  ].join("\n");
}

// U-02 è comune a PT e Atleta e l'utente non è autenticato: niente "Area PT", menu o avatar.
function Header() {
  return (
    <Box component="header" mb="lg" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
      <Group h={56} maw={1320} mx="auto" gap={6}><IconBarbell size={22} /><Text fw={700}>Nome Applicativo</Text></Group>
    </Box>
  );
}

function PrototypeBar() {
  const update = useUpdate();
  const pill: React.CSSProperties = { position: "fixed", left: "50%", transform: "translateX(-50%)", zIndex: 400, background: "var(--mantine-color-dark-9)", color: "white" };
  const btn = { px: "sm", h: 28, fz: "xs", fw: 500, c: "white", style: { borderRadius: 999, whiteSpace: "nowrap" as const, flexShrink: 0 } };
  return (
    <>
      {S.showState && (
        <Paper data-prototype-bar shadow="xl" radius="md" p="sm" style={{ ...pill, bottom: "calc(68px + env(safe-area-inset-bottom, 0px))", width: "min(640px, calc(100% - 32px))", maxHeight: "50vh", overflow: "auto" }}>
          <Code block style={{ background: "transparent", color: "white", whiteSpace: "pre-wrap" }}>{stateDump()}</Code>
        </Paper>
      )}
      <Group data-prototype-bar gap={4} wrap="nowrap" p={4} style={{ ...pill, bottom: "calc(16px + env(safe-area-inset-bottom, 0px))", borderRadius: 999, boxShadow: "0 8px 24px rgba(0,0,0,.35)", width: "max-content", maxWidth: "calc(100% - 32px)", overflowX: "auto" }}>
        <Text size="xs" fw={500} px="sm" style={{ whiteSpace: "nowrap" }}><Text span inherit opacity={0.6} visibleFrom="sm">Prototipo Mantine · </Text>U-02</Text>
        <Box w={1} h={16} bg="rgba(255,255,255,.25)" style={{ flexShrink: 0 }} />
        {(S.view === "sent" || S.link) && S.view !== "email" && <UnstyledButton {...btn} onClick={() => update(openEmail)}>Apri l'email</UnstyledButton>}
        {S.link && <UnstyledButton {...btn} onClick={() => update(() => { S.now += LINK_MINUTES + 1; })}>+61 min</UnstyledButton>}
        <UnstyledButton {...btn} aria-pressed={S.showState} onClick={() => update(() => { S.showState = !S.showState; })}>{S.showState ? "Nascondi stato" : "Stato"}</UnstyledButton>
        <UnstyledButton {...btn} opacity={0.7} onClick={() => update(reset)}>Reset</UnstyledButton>
      </Group>
    </>
  );
}

export function App() {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const update = (fn?: () => void) => { fn?.(); bump(); };
  const { Page } = PAGES[S.view];
  return (
    <UpdateContext.Provider value={update}>
      {S.view === "email" ? <Text size="sm" c="dimmed" ta="center" py="lg">Email ricevuta, fuori dall'applicazione</Text> : <Header />}
      <Box maw={1320} mx="auto" pb={96}><Page /></Box>
      <PrototypeBar />
    </UpdateContext.Provider>
  );
}
