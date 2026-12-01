// PROTOTIPO USA E GETTA. Pagine di PT-09: dettaglio dell'assegnazione (passo 3), settimana (passo 5), form dell'esercizio (passo 7).
// Una pagina per passo con Breadcrumbs, come il wizard di PT-05. Tabella delle sessioni e campi come in PT-05 e PT-04.
import {
  Alert, Anchor, Badge, Box, Breadcrumbs, Button, Divider, Group, NumberInput, Paper, SegmentedControl, Stack, Switch, Table, Text, ThemeIcon, Title, UnstyledButton,
} from "@mantine/core";
import {
  IconBarbell, IconCheck, IconChevronLeft, IconChevronRight, IconCornerDownRight, IconInfoCircle, IconLock, IconPencil, IconRestore,
} from "@tabler/icons-react";
import { endOf, fmt, fmtLong, fullName } from "./domain";
import { PeriodBadge } from "./shared";
import {
  type RepsDraft, type Row, type Session, SESSIONS, baseValues, blockOf, blocksOf, dropWeight, isEditable, isFinished, kgLabel, num, plural, resizeReps,
  restLabel, row, sessionOf, setsLabel, validate, weekEnd, weekStart, weekState,
} from "./training";
import {
  S, assignment, backToAthlete, backToList, currentAthlete, custom, customCount, isCustom, isDirty, openAssignment, openForm, openWeek, restore, save,
  useUpdate, values,
} from "./store";

const line = "1px solid var(--mantine-color-default-border)";
const VIOLET = "var(--mantine-color-violet-light-color)";
/** Un testo che non è un numero (per esempio ",") vale come campo vuoto: flusso 9a. */
const toNum = (v: number | string) => (v === "" || Number.isNaN(Number(v)) ? "" : Number(v));

function Crumbs() {
  const update = useUpdate();
  const a = assignment();
  const v = S.ui.aView;
  const link = (k: string, label: string, fn: () => void) => <Anchor key={k} size="sm" component="button" onClick={() => update(fn)}>{label}</Anchor>;
  const items: React.ReactNode[] = [
    link("l", "Atleti", backToList),
    link("a", fullName(currentAthlete()), backToAthlete),
    v === "assignment" ? <Text key="p" size="sm">{a.plan}</Text> : link("p", a.plan, openAssignment),
  ];
  if (v === "week") items.push(<Text key="w" size="sm">Week {S.week}</Text>);
  if (v === "form") items.push(link("w", `Week ${S.week}`, () => openWeek(S.week)), <Text key="f" size="sm">{row(S.draft!.ex).name}</Text>);
  return <Breadcrumbs style={{ flexWrap: "wrap" }}>{items}</Breadcrumbs>;
}

function WeekStateBadge({ w }: { w: number }) {
  const s = weekState(assignment(), w);
  if (s === "current") return <Badge color="green">Settimana corrente</Badge>;
  if (s === "past") return <Badge variant="light" color="gray" leftSection={<IconLock size={12} />}>Trascorsa</Badge>;
  return null;
}
/** Passo 3: segnala le settimane che contengono personalizzazioni. */
function CustomBadge({ w }: { w: number }) {
  const n = customCount(w);
  return n ? <Badge variant="light" color="violet" leftSection={<IconPencil size={12} />}>{plural(n, "esercizio personalizzato", "esercizi personalizzati")}</Badge> : null;
}

/** Passo 3: nome della scheda, periodo di validità ed elenco delle settimane. */
function AssignmentPage() {
  const update = useUpdate();
  const a = assignment();
  return (
    <Stack gap="lg">
      <div>
        <Group gap="xs"><Title order={2}>{a.plan}</Title><PeriodBadge a={a} /></Group>
        <Text size="sm" c="dimmed">{fmtLong(a.start)} → {fmtLong(endOf(a))} · {a.weeks} settimane</Text>
      </div>
      {isFinished(a)
        // Flusso 4a, con il testo della SRS.
        ? <Alert variant="light" color="gray" icon={<IconLock />} title="Scheda terminata: non ci sono settimane modificabili" />
        : <Text size="sm" c="dimmed">Scegli la settimana da personalizzare. Le modifiche valgono solo per {fullName(currentAthlete())}.</Text>}
      {blocksOf(a).map((weeks, i) => (
        <Paper key={i} withBorder radius="md" style={{ overflow: "hidden" }}>
          <Group gap="xs" px="md" py="sm" style={{ borderBottom: line }}>
            <Text fw={600}>Blocco {i + 1}</Text><Badge variant="default">{weeks.length} settimane</Badge>
          </Group>
          {weeks.map((w, k) => {
            const st = weekState(a, w);
            return (
              <UnstyledButton key={w} w="100%" px="md" py="sm" onClick={() => update(() => openWeek(w))}
                style={{ borderTop: k ? line : undefined, background: st === "current" ? "var(--mantine-color-green-light)" : undefined }}>
                <Group wrap="nowrap">
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Group gap={6}><Text fw={500} c={st === "past" ? "dimmed" : undefined}>Week {w}</Text><WeekStateBadge w={w} /><CustomBadge w={w} /></Group>
                    <Text size="sm" c="dimmed">{fmt(weekStart(a, w))} – {fmt(weekEnd(a, w))}</Text>
                  </Box>
                  <IconChevronRight size={16} color="var(--mantine-color-dimmed)" style={{ flexShrink: 0 }} />
                </Group>
              </UnstyledButton>
            );
          })}
        </Paper>
      ))}
      <Group><Button variant="default" leftSection={<IconChevronLeft size={16} />} onClick={() => update(backToAthlete)}>Torna all'atleta</Button></Group>
    </Stack>
  );
}

/** Nota 1: mostra la personalizzazione con il valore base sotto, altrimenti solo il valore base. */
function Value({ label, base, changed }: { label: string; base: string; changed: boolean }) {
  if (!changed) return <Text size="sm">{label}</Text>;
  return <div><Text size="sm" fw={700} c={VIOLET}>{label}</Text><Text size="xs" c="dimmed">base {base}</Text></div>;
}

function SessionTable({ s }: { s: Session }) {
  const update = useUpdate();
  const w = S.week;
  const ed = isEditable(assignment(), w);
  const exRow = (r: Row) => {
    const v = values(w, r.id), b = baseValues(w, r.id), c = custom(w, r.id);
    return (
      <Table.Tr key={r.id} style={{ cursor: ed ? "pointer" : undefined }} bg={S.ui.highlight === r.id ? "var(--mantine-color-green-light)" : undefined}
        onClick={ed ? () => update(() => openForm(r.id)) : undefined}>
        <Table.Td>
          <Group gap="xs">
            {ed ? <UnstyledButton fz="sm" fw={500}>{r.name}</UnstyledButton> : <Text size="sm" fw={500}>{r.name}</Text>}
            {r.superset && <Badge size="xs" variant="outline" color="gray">Superset {r.superset}</Badge>}
            {isCustom(w, r.id) && <Badge size="xs" variant="light" color="violet">Personalizzato</Badge>}
          </Group>
        </Table.Td>
        <Table.Td><Value label={setsLabel(v.reps)} base={setsLabel(b.reps)} changed={c.reps !== undefined} /></Table.Td>
        <Table.Td><Value label={restLabel(r, v.rest)} base={restLabel(r, b.rest)} changed={c.rest !== undefined} /></Table.Td>
        <Table.Td ta="right"><Value label={kgLabel(v.weight)} base={kgLabel(b.weight)} changed={c.weight !== undefined} /></Table.Td>
        {ed && <Table.Td><IconChevronRight size={16} color="var(--mantine-color-dimmed)" style={{ display: "block" }} /></Table.Td>}
      </Table.Tr>
    );
  };
  const dropRow = (r: Row) => (
    <Table.Tr key={r.id + "-drop"} bg="var(--mantine-color-default-hover)">
      <Table.Td pl="lg"><Group gap={4} c="dimmed"><IconCornerDownRight size={14} /><Text size="sm">Drop-set × {num(r.drop!)}</Text></Group></Table.Td>
      <Table.Td><Text size="sm" c="dimmed">1 × max</Text></Table.Td>
      <Table.Td><Text size="sm" c="dimmed">—</Text></Table.Td>
      <Table.Td ta="right"><Text size="sm" c="dimmed">{kgLabel(dropWeight(values(w, r.id).weight, r.drop!))}</Text></Table.Td>
      {ed && <Table.Td />}
    </Table.Tr>
  );
  return (
    <Table.ScrollContainer minWidth={600}>
      <Table verticalSpacing="xs" highlightOnHover={ed} layout="fixed">
        <Table.Thead><Table.Tr><Table.Th w="46%">Esercizio</Table.Th><Table.Th>Serie × rip.</Table.Th><Table.Th>Recupero</Table.Th><Table.Th ta="right">Peso</Table.Th>{ed && <Table.Th w={40} />}</Table.Tr></Table.Thead>
        <Table.Tbody>{s.rows.flatMap((r) => [exRow(r), ...(r.drop ? [dropRow(r)] : [])])}</Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

/** Passi 4-6: sessioni della settimana con i valori previsti per l'atleta. */
function WeekPage() {
  const update = useUpdate();
  const a = assignment();
  const w = S.week;
  return (
    <Stack gap="lg">
      <div>
        <Group gap="xs"><Title order={2}>Week {w}</Title><WeekStateBadge w={w} /><CustomBadge w={w} /></Group>
        <Text size="sm" c="dimmed">{a.plan} · Blocco {blockOf(w)} · {fmt(weekStart(a, w))} – {fmt(weekEnd(a, w))}</Text>
      </div>
      {isEditable(a, w)
        ? <Text size="sm" c="dimmed">Premi su un esercizio per cambiare peso, serie/ripetizioni o recupero in questa settimana.</Text>
        : <Alert variant="light" color="gray" icon={<IconLock />} title="Settimana trascorsa, in sola lettura">L'atleta si è già allenato con questi valori. Puoi modificare solo la settimana corrente e quelle successive.</Alert>}
      {SESSIONS.map((s) => (
        <Paper key={s.id} withBorder radius="md" p="md">
          <Text fw={600} mb="xs">{s.name} · {s.focus}</Text>
          <SessionTable s={s} />
        </Paper>
      ))}
      <Group justify="space-between">
        <Button variant="default" leftSection={<IconChevronLeft size={16} />} onClick={() => update(openAssignment)}>Tutte le settimane</Button>
        <Group gap="xs">
          <Button variant="subtle" disabled={w === 1} leftSection={<IconChevronLeft size={14} />} onClick={() => update(() => openWeek(w - 1))}>{w > 1 ? `Week ${w - 1}` : "Precedente"}</Button>
          <Button variant="subtle" disabled={w === a.weeks} rightSection={<IconChevronRight size={14} />} onClick={() => update(() => openWeek(w + 1))}>{w < a.weeks ? `Week ${w + 1}` : "Successiva"}</Button>
        </Group>
      </Group>
    </Stack>
  );
}

// Come RepsField in PT-04.
function RepsField({ r, error, label }: { r: RepsDraft; error?: string; label?: string }) {
  const update = useUpdate();
  return (
    <Stack gap={4}>
      <Group gap="xs" align="flex-start" wrap="wrap">
        {label && <Text size="sm" w={64} pt={6}>{label}</Text>}
        <SegmentedControl size="xs" value={r.type} onChange={(v) => update(() => { r.type = v as RepsDraft["type"]; })}
          data={[{ value: "fixed", label: "Fisse" }, { value: "range", label: "Intervallo" }, { value: "failure", label: "Cedimento" }]} />
        {r.type === "fixed" && <NumberInput size="xs" w={110} aria-label="Ripetizioni" min={1} allowDecimal={false} allowNegative={false} suffix=" rip." value={r.n} onChange={(v) => update(() => { r.n = toNum(v); })} error={!!error} />}
        {r.type === "range" && (
          <Group gap={4} wrap="nowrap">
            <NumberInput size="xs" w={70} aria-label="Minimo" min={1} allowDecimal={false} allowNegative={false} value={r.min} onChange={(v) => update(() => { r.min = toNum(v); })} error={!!error} />
            <Text size="sm">–</Text>
            <NumberInput size="xs" w={70} aria-label="Massimo" min={1} allowDecimal={false} allowNegative={false} value={r.max} onChange={(v) => update(() => { r.max = toNum(v); })} error={!!error} />
            <Text size="sm" c="dimmed">rip.</Text>
          </Group>
        )}
        {r.type === "failure" && <Text size="sm" c="dimmed" pt={4}>fino al cedimento muscolare</Text>}
      </Group>
      {error && <Text size="xs" c="red" pl={label ? 72 : 0}>{error}</Text>}
    </Stack>
  );
}

/** Passi 7-9 e flusso 7a. */
function FormPage() {
  const update = useUpdate();
  const d = S.draft!;
  const r = row(d.ex);
  const w = S.week;
  const b = baseValues(w, d.ex);
  const cust = isCustom(w, d.ex);
  const err = d.showErrors ? validate(d) : {};
  return (
    <Stack gap="lg">
      <div>
        <Group gap="xs"><Title order={2}>{r.name}</Title>{cust && <Badge variant="light" color="violet" leftSection={<IconPencil size={12} />}>Personalizzato</Badge>}</Group>
        <Text size="sm" c="dimmed">{sessionOf(d.ex).name} · Week {w} · {assignment().plan}</Text>
      </div>
      <Paper withBorder radius="md" p="lg" maw={720}>
        <form onSubmit={(ev) => { ev.preventDefault(); update(save); }}>
          <Stack gap="md">
            <Group wrap="wrap">
              <ThemeIcon variant="light" size="lg"><IconBarbell size={18} /></ThemeIcon>
              <Box style={{ flex: 1, minWidth: 180 }}>
                <Text size="sm" c="dimmed">Valori base</Text>
                <Text fw={600}>{kgLabel(b.weight)} · {setsLabel(b.reps)}{r.lockedRest ? "" : ` · recupero ${b.rest} s`}</Text>
              </Box>
              {cust && <Button size="xs" variant="default" leftSection={<IconRestore size={14} />} onClick={() => update(restore)}>Ripristina</Button>}
            </Group>
            <Divider />
            {Object.keys(err).length > 0 && <Alert color="red" variant="light" icon={<IconInfoCircle />} title="Controllare i dati inseriti" />}
            <Group align="flex-start" gap="lg">
              <NumberInput label="Peso" description={`Base: ${kgLabel(b.weight)}`} w={150} min={0} step={2.5} decimalScale={2} decimalSeparator="," allowNegative={false} suffix=" kg"
                value={d.weight} error={err.weight} onChange={(v) => update(() => { d.weight = toNum(v); })} />
              <NumberInput label="Serie" description={r.superset ? "Fisse nel superset" : `Base: ${b.reps.length}`} w={140} min={1} max={12} allowDecimal={false} allowNegative={false}
                disabled={!!r.superset} value={d.sets} error={err.sets} onChange={(v) => update(() => { d.sets = toNum(v); resizeReps(d); })} />
              {r.lockedRest
                ? <Box w={220}><Text size="sm" fw={500}>Recupero tra le serie</Text><Text size="xs" c="dimmed">Nel superset si imposta sull'ultimo esercizio.</Text></Box>
                : <NumberInput label="Recupero tra le serie" description={`Base: ${b.rest} s`} w={200} min={0} step={15} allowDecimal={false} allowNegative={false} suffix=" s"
                    value={d.rest} error={err.rest} onChange={(v) => update(() => { d.rest = toNum(v); })} />}
            </Group>
            <Stack gap="xs">
              <Group justify="space-between">
                <div><Text size="sm" fw={500}>Ripetizioni</Text><Text size="xs" c="dimmed">Base: {setsLabel(b.reps)}</Text></div>
                <Switch size="xs" label="Uguali per ogni serie" checked={d.same} onChange={(ev) => { const x = ev.currentTarget.checked; update(() => { d.same = x; if (!x) d.reps = d.reps.map(() => ({ ...d.reps[0] })); }); }} />
              </Group>
              {d.same ? <RepsField r={d.reps[0]} error={err.reps0} /> : d.reps.map((x, k) => <RepsField key={k} r={x} label={`Serie ${k + 1}`} error={err[`reps${k}`]} />)}
            </Stack>
            {r.drop && <Text size="sm" c="dimmed"><IconCornerDownRight size={14} style={{ verticalAlign: -2 }} /> Drop-set × {num(r.drop)}: {d.weight === "" ? "—" : kgLabel(dropWeight(d.weight, r.drop))}, calcolato dal peso.</Text>}
            <Alert variant="light" color="gray" icon={<IconInfoCircle />} p="xs">
              <Text size="xs">La modifica vale solo per {fullName(currentAthlete())} e solo per la week {w}. La scheda non cambia.</Text>
            </Alert>
            <Group justify="space-between" mt="sm">
              <Button variant="default" onClick={() => update(() => openWeek(w))}>Annulla</Button>
              <Button type="submit" leftSection={<IconCheck size={16} />} disabled={!isDirty()}>Salva</Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}

export function Customization() {
  const View = { assignment: AssignmentPage, week: WeekPage, form: FormPage }[S.ui.aView as "assignment" | "week" | "form"];
  return <Stack gap="lg"><Crumbs /><View /></Stack>;
}
