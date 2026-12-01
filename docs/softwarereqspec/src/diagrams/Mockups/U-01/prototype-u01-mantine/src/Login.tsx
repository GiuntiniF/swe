// PROTOTIPO USA E GETTA. Passi 1-4: form di login. Flusso alternativo 5a: un unico messaggio di errore.
import { Alert, Anchor, Box, Button, Container, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { S, forgotPassword, login, useUpdate } from "./store";

export function Login() {
  const update = useUpdate();
  return (
    <Container size={420} px={0} pt="xl">
      <Stack gap="lg">
        <Box>
          <Title order={2}>Accedi</Title>
          <Text c="dimmed" size="sm">Inserisci la tua email e la tua password.</Text>
        </Box>
        <Paper withBorder radius="md" p="lg">
          {/* noValidate: i messaggi del browser distinguerebbero i campi, la SRS chiede un solo messaggio. */}
          <form noValidate autoComplete="off" onSubmit={(e) => { e.preventDefault(); update(login); }}>
            <Stack gap="md">
              {S.error && <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />} title="Email o password non validi" />}
              {/* 5a: i due campi sono segnalati insieme, così il sistema non dice quale è sbagliato. */}
              <TextInput id="email" label="Email" type="email" autoComplete="off" error={S.error} value={S.email}
                onChange={(e) => { const v = e.currentTarget.value; update(() => { S.email = v; S.error = false; }); }} />
              <PasswordInput id="password" label="Password" autoComplete="off" error={S.error} aria-invalid={S.error || undefined} value={S.password}
                visibilityToggleButtonProps={{ "aria-label": "Mostra o nascondi la password" }}
                onChange={(e) => { const v = e.currentTarget.value; update(() => { S.password = v; S.error = false; }); }} />
              <Button type="submit" fullWidth>Accedi</Button>
              <Group justify="center">
                <Anchor size="sm" component="button" type="button" onClick={forgotPassword}>Password dimenticata?</Anchor>
              </Group>
            </Stack>
          </form>
        </Paper>
      </Stack>
    </Container>
  );
}
