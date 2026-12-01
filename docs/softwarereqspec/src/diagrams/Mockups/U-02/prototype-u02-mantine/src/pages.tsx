// PROTOTIPO USA E GETTA. Le pagine di U-02: stesso layout del login di U-01, stessa card di esito di PT-05.
import { Alert, Anchor, Box, Button, Center, Container, Divider, Group, List, Paper, PasswordInput, Stack, Text, TextInput, ThemeIcon, Title } from "@mantine/core";
import { IconAlertCircle, IconCircleCheck, IconLinkOff, IconMail } from "@tabler/icons-react";
import { LINK_MINUTES, REQUIREMENTS_TEXT, clock, userOf } from "./domain";
import { S, goLogin, goRequest, login, openLink, sendLink, submitPassword, useUpdate } from "./store";

const EYE = { "aria-label": "Mostra o nascondi la password" };

/** Titolo, card e form come in Login.tsx di U-01. */
function FormPage({ title, text, onSubmit, children }: { title: string; text: string; onSubmit: () => void; children: React.ReactNode }) {
  const update = useUpdate();
  return (
    <Container size={420} px={0} pt="xl">
      <Stack gap="lg">
        <Box>
          <Title order={2}>{title}</Title>
          <Text c="dimmed" size="sm">{text}</Text>
        </Box>
        <Paper withBorder radius="md" p="lg">
          <form autoComplete="off" onSubmit={(e) => { e.preventDefault(); update(onSubmit); }}><Stack gap="md">{children}</Stack></form>
        </Paper>
      </Stack>
    </Container>
  );
}

function LinkRow({ label, onClick }: { label: string; onClick: () => void }) {
  const update = useUpdate();
  return <Group justify="center"><Anchor size="sm" component="button" type="button" onClick={() => update(onClick)}>{label}</Anchor></Group>;
}

/** Card di esito centrata, come la conferma di PT-05. */
function Outcome({ color, icon, title, text, children }: { color: string; icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  const update = useUpdate();
  return (
    <Container size={520} px={0} pt="xl">
      <Paper withBorder radius="md" p="xl">
        <Stack align="center" ta="center">
          <ThemeIcon size={56} radius="xl" variant="light" color={color}>{icon}</ThemeIcon>
          <Title order={2}>{title}</Title>
          <Text c="dimmed" style={{ overflowWrap: "anywhere" }}>{text}</Text>
          {children}
          <Button fullWidth onClick={() => update(goLogin)}>Torna al login</Button>
        </Stack>
      </Paper>
    </Container>
  );
}

/** Passi 1 e 10. È solo il punto di partenza e di arrivo: il login completo è il prototipo U-01. */
export function Login() {
  return (
    <FormPage title="Accedi" text="Inserisci la tua email e la tua password." onSubmit={login}>
      {S.changed && (
        <Alert color="green" variant="light" icon={<IconCircleCheck size={18} />} title="Password reimpostata">Ora puoi accedere con la nuova password.</Alert>
      )}
      <TextInput id="login-email" label="Email" type="email" autoComplete="off" />
      <PasswordInput id="login-password" label="Password" autoComplete="off" visibilityToggleButtonProps={EYE} />
      <Button type="submit" fullWidth>Accedi</Button>
      <LinkRow label="Password dimenticata?" onClick={goRequest} />
    </FormPage>
  );
}

/** Passi 2 e 3. */
export function Request() {
  const update = useUpdate();
  return (
    <FormPage title="Recupero password" text="Inserisci la tua email. Ti inviamo un link per scegliere una nuova password." onSubmit={sendLink}>
      <TextInput id="request-email" label="Email" type="email" required withAsterisk={false} autoComplete="off"
        value={S.email} onChange={(e) => { const v = e.currentTarget.value; update(() => { S.email = v; }); }} />
      <Button type="submit" fullWidth>Invia</Button>
      <LinkRow label="Torna al login" onClick={goLogin} />
    </FormPage>
  );
}

/** Passo 5 e flusso 4a: il testo non dipende dal fatto che l'email sia registrata. */
export function Sent() {
  return (
    <Outcome color="green" icon={<IconMail size={30} />} title="Controlla la tua email"
      text={`Se l'indirizzo ${S.email.trim()} è registrato, riceverai un'email con il link per reimpostare la password.`}>
      <Alert color="blue" variant="light" ta="left" w="100%" icon={<IconMail />} title="Il link vale un'ora">Se non trovi l'email, guarda anche nella posta indesiderata.</Alert>
    </Outcome>
  );
}

/** Passo 6. Non è una pagina dell'applicazione: è il contenuto dell'email ricevuta. */
export function Email() {
  const update = useUpdate();
  const l = S.link!;
  return (
    <Container size={520} px={0}>
      <Paper withBorder radius="md">
        <Stack gap={2} p="lg">
          <Text fw={600} size="lg">Reimposta la tua password</Text>
          <Text size="sm" c="dimmed">A: {l.email}</Text>
          <Text size="sm" c="dimmed">Ricevuta alle {clock(l.sentAt)}</Text>
        </Stack>
        <Divider />
        <Stack p="lg">
          <Text>Ciao {userOf(l.email)!.name},</Text>
          <Text>abbiamo ricevuto una richiesta di reimpostare la tua password. Per sceglierne una nuova premi il link:</Text>
          <Center><Anchor component="button" type="button" fw={600} onClick={() => update(openLink)}>Reimposta la password</Anchor></Center>
          <Text size="sm" c="dimmed">Il link vale un'ora dalla richiesta, fino alle {clock(l.sentAt + LINK_MINUTES)}, e si può usare una volta sola.</Text>
          <Text size="sm" c="dimmed">Se non hai fatto tu la richiesta, ignora questa email: la tua password resta la stessa.</Text>
        </Stack>
      </Paper>
    </Container>
  );
}

/** Passi 7 e 8, flusso 9a. */
export function Reset() {
  const update = useUpdate();
  const e = S.error;
  return (
    <FormPage title="Nuova password" text="Scegli la nuova password del tuo account." onSubmit={submitPassword}>
      {e && (
        <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />} title="Controllare i dati inseriti">
          {e.missing.length > 0 && <><Text size="sm">La nuova password non rispetta questi requisiti:</Text><List size="sm">{e.missing.map((m) => <List.Item key={m}>{m}</List.Item>)}</List></>}
          {e.mismatch && <Text size="sm" mt={e.missing.length ? "xs" : 0}>Le due password non coincidono.</Text>}
        </Alert>
      )}
      <PasswordInput id="reset-password" label="Nuova password" description={REQUIREMENTS_TEXT} autoComplete="off" visibilityToggleButtonProps={EYE}
        value={S.password} error={!!e?.missing.length} onChange={(ev) => { const v = ev.currentTarget.value; update(() => { S.password = v; }); }} />
      <PasswordInput id="reset-confirm" label="Conferma la nuova password" autoComplete="off" visibilityToggleButtonProps={EYE}
        value={S.confirm} error={!!e?.mismatch} onChange={(ev) => { const v = ev.currentTarget.value; update(() => { S.confirm = v; }); }} />
      <Button type="submit" fullWidth>Reimposta Password</Button>
    </FormPage>
  );
}

/** Flussi 6a e 9b: il rimando al passo 1 è la pagina di login con "Password dimenticata?". */
export function Invalid() {
  return (
    <Outcome color="red" icon={<IconLinkOff size={30} />} title="Link non valido o scaduto"
      text={'Per ricevere un nuovo link torna al login e premi "Password dimenticata?".'} />
  );
}
