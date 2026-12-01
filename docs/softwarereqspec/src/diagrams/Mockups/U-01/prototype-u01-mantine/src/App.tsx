// PROTOTIPO USA E GETTA. U-01 nello stile scelto per PT-05. L'utente non è autenticato: l'header non ha né menu né avatar.
// La barra in basso serve solo al prototipo: ha l'attributo data-prototype-bar, così gli screenshot la possono nascondere.
import { useReducer } from "react";
import { Box, Code, Group, Menu, Paper, Text, UnstyledButton } from "@mantine/core";
import { IconBarbell } from "@tabler/icons-react";
import { APP_NAME, SCENARIOS } from "./domain";
import { S, UpdateContext, fill, reset } from "./store";
import { Login } from "./Login";

function stateDump() {
  return [
    "Vista: login",
    "",
    `Email:     ${S.email || "—"}`,
    `Password:  ${S.password ? "•".repeat(S.password.length) : "—"}`,
    `Errore:    ${S.error ? "credenziali non valide (flusso 5a)" : "—"}`,
    `Utente:    ${S.user ? `${S.user.name} (${S.user.role})${S.user.firstAccess ? ", primo accesso (flusso 6a)" : ""}` : "non autenticato"}`,
  ].join("\n");
}

function Header() {
  return (
    <Box component="header" mb="lg" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
      <Group h={56} maw={1320} mx="auto" gap="lg">
        <Group gap={6}><IconBarbell size={22} /><Text fw={700}>{APP_NAME}</Text></Group>
      </Group>
    </Box>
  );
}

function PrototypeBar({ update }: { update: (fn?: () => void) => void }) {
  const pill: React.CSSProperties = { position: "fixed", left: "50%", transform: "translateX(-50%)", zIndex: 400, background: "var(--mantine-color-dark-9)", color: "white" };
  const btn = { px: "sm", h: 28, fz: "xs", fw: 500, c: "white", style: { borderRadius: 999, whiteSpace: "nowrap" as const } };
  return (
    <>
      {S.showState && (
        <Paper data-prototype-bar shadow="xl" radius="md" p="sm" style={{ ...pill, bottom: "calc(68px + env(safe-area-inset-bottom, 0px))", width: "min(640px, calc(100% - 32px))", maxHeight: "50vh", overflow: "auto" }}>
          <Code block style={{ background: "transparent", color: "white", whiteSpace: "pre-wrap" }}>{stateDump()}</Code>
        </Paper>
      )}
      <Group data-prototype-bar gap={4} wrap="nowrap" p={4} style={{ ...pill, bottom: "calc(16px + env(safe-area-inset-bottom, 0px))", borderRadius: 999, boxShadow: "0 8px 24px rgba(0,0,0,.35)", maxWidth: "calc(100% - 32px)" }}>
        <Text size="xs" fw={500} px="sm" style={{ whiteSpace: "nowrap" }}><Text span inherit visibleFrom="xs" opacity={0.6}>Prototipo Mantine · </Text>U-01</Text>
        <Box w={1} h={16} bg="rgba(255,255,255,.25)" style={{ flexShrink: 0 }} />
        <Menu position="top" zIndex={500}>
          <Menu.Target><UnstyledButton {...btn}>Compila il form…</UnstyledButton></Menu.Target>
          <Menu.Dropdown>
            {SCENARIOS.map((s) => <Menu.Item key={s.label} onClick={() => update(() => fill(s.email, s.password))}>{s.label}</Menu.Item>)}
            <Menu.Divider />
            <Menu.Item onClick={() => update(reset)}>Svuota</Menu.Item>
          </Menu.Dropdown>
        </Menu>
        <UnstyledButton {...btn} aria-pressed={S.showState} onClick={() => update(() => { S.showState = !S.showState; })}>{S.showState ? "Nascondi stato" : "Stato"}</UnstyledButton>
      </Group>
    </>
  );
}

export function App() {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const update = (fn?: () => void) => { fn?.(); bump(); };
  return (
    <UpdateContext.Provider value={update}>
      <Header />
      <Box maw={1320} mx="auto" pb={96}><Login /></Box>
      <PrototypeBar update={update} />
    </UpdateContext.Provider>
  );
}
