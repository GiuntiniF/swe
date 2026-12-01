// PROTOTIPO USA E GETTA. PT-09 nello stile di PT-05 e PT-08: dettaglio atleta a tab, poi una pagina per passo.
// La barra in basso serve solo al prototipo: ha l'attributo data-prototype-bar, così gli screenshot la possono nascondere.
import { useEffect, useReducer } from "react";
import { Avatar, Box, Code, Container, Group, Paper, Text, UnstyledButton } from "@mantine/core";
import { IconBarbell } from "@tabler/icons-react";
import { athlete, fmt, fullName } from "./domain";
import { ROWS, isEditable, kgLabel, restLabel, setsLabel, weekStart, weekState } from "./training";
import { S, UpdateContext, assignment, custom, customCount, isCustom, redraw, reset, values } from "./store";
import { AthleteList } from "./AthleteList";
import { AthleteDetail } from "./AthleteDetail";
import { Customization } from "./Customization";

const VIEWS = { list: "elenco atleti", detail: "dettaglio atleta (passo 1)", assignment: "assegnazione (passo 3)", week: "settimana (passo 5)", form: "form dell'esercizio (passo 7)" };

function stateDump() {
  const v = S.ui.aView;
  const lines = [`Vista: ${VIEWS[v]}`, `Atleta: ${fullName(athlete(S.ui.selected!))}`, `Ultima email all'atleta (passo 11): ${S.lastMail ?? "nessuna"}`, ""];
  if (v === "list" || v === "detail") return [...lines, "Nessuna assegnazione aperta."].join("\n");
  const a = assignment();
  lines.push(`Assegnazione "${a.plan}" dal ${fmt(a.start)}`);
  for (let w = 1; w <= a.weeks; w++) {
    const st = { past: "trascorsa", current: "corrente", future: "futura" }[weekState(a, w)];
    lines.push(`  Week ${String(w).padEnd(2)} ${fmt(weekStart(a, w))} ${st.padEnd(9)} ${isEditable(a, w) ? "modificabile" : "sola lettura"} · personalizzati ${customCount(w)}${v !== "assignment" && w === S.week ? "  ◀" : ""}`);
  }
  if (v === "assignment") return lines.join("\n");
  lines.push("", `Valori della week ${S.week} (* = personalizzato; tra parentesi i soli valori salvati):`);
  for (const r of ROWS) {
    const x = values(S.week, r.id);
    const c = isCustom(S.week, r.id);
    lines.push(`  ${c ? "*" : " "} ${r.name.padEnd(24)} ${kgLabel(x.weight).padEnd(9)} ${setsLabel(x.reps).padEnd(7)} ${restLabel(r, x.rest).padEnd(6)}${c ? `(${Object.keys(custom(S.week, r.id)).join(", ")})` : ""}`);
  }
  return lines.join("\n");
}

function Header() {
  return (
    <Box component="header" mb="lg" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
      <Group h={56} maw={1320} mx="auto" gap="lg">
        <Group gap={6}><IconBarbell size={22} /><Text fw={700}>Area PT</Text></Group>
        <Group gap="md" visibleFrom="sm">
          {["Atleti", "Schede", "Palestre", "Appuntamenti"].map((n) => <Text key={n} size="sm" fw={n === "Atleti" ? 600 : 400} c={n === "Atleti" ? undefined : "dimmed"}>{n}</Text>)}
        </Group>
        <Avatar size="sm" radius="xl" ml="auto">PT</Avatar>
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
        <Paper data-prototype-bar shadow="xl" radius="md" p="sm" style={{ ...pill, bottom: "calc(68px + env(safe-area-inset-bottom, 0px))", width: "min(720px, calc(100% - 32px))", maxHeight: "50vh", overflow: "auto" }}>
          <Code block style={{ background: "transparent", color: "white", whiteSpace: "pre-wrap" }}>{stateDump()}</Code>
        </Paper>
      )}
      <Group data-prototype-bar gap={4} wrap="nowrap" p={4} style={{ ...pill, bottom: "calc(16px + env(safe-area-inset-bottom, 0px))", borderRadius: 999, boxShadow: "0 8px 24px rgba(0,0,0,.35)", maxWidth: "calc(100% - 32px)" }}>
        <Text size="xs" fw={500} px="sm" style={{ whiteSpace: "nowrap" }}><span style={{ opacity: 0.6 }}>Prototipo Mantine · </span>PT-09</Text>
        <Box w={1} h={16} bg="rgba(255,255,255,.25)" style={{ flexShrink: 0 }} />
        <UnstyledButton {...btn} aria-pressed={S.showState} onClick={() => update(() => { S.showState = !S.showState; })}>{S.showState ? "Nascondi stato" : "Stato"}</UnstyledButton>
        <UnstyledButton {...btn} opacity={0.7} onClick={() => update(reset)}>Reset</UnstyledButton>
      </Group>
    </>
  );
}

export function App() {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const update = (fn?: () => void) => { fn?.(); bump(); };
  redraw.run = bump;
  const { aView } = S.ui;
  const { week } = S;
  useEffect(() => { window.scrollTo(0, 0); }, [aView, week]);
  const View = aView === "list" ? AthleteList : aView === "detail" ? AthleteDetail : Customization;
  return (
    <UpdateContext.Provider value={update}>
      <Header />
      <Box maw={1320} mx="auto" pb={96}>
        <Container size="lg" px={0}><View /></Container>
      </Box>
      <PrototypeBar update={update} />
    </UpdateContext.Provider>
  );
}
