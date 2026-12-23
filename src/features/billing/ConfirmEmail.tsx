import { useState } from "react";
import { Alert, Button, Group, PinInput, Stack, Text } from "@mantine/core";
import { IconGift } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { FormModal } from "../../components/FormModal.tsx";
import { useBilling, useRefreshBilling } from "../../hooks/billing.ts";
import { billingApi } from "../../lib/billingApi.ts";
import { notify } from "../../notify.ts";

/** Offers the free credits until the email is confirmed; shows nothing after that. */
export function ConfirmEmailOffer() {
  const billing = useBilling();
  const refresh = useRefreshBilling();
  const [opened, setOpened] = useState(false);
  const [code, setCode] = useState("");

  const send = useMutation({ mutationFn: billingApi.sendEmailCode });
  const confirm = useMutation({
    mutationFn: billingApi.confirmEmail,
    onSuccess: async () => {
      setOpened(false);
      await refresh();
      notify("Email confirmed. Your free credits are ready.");
    },
    onError: () => setCode(""),
  });

  const offer = billing.data?.welcomeCredits ?? 0;
  if (!billing.data || billing.data.emailVerified || offer === 0) return null;

  const open = () => {
    setCode("");
    confirm.reset();
    setOpened(true);
    send.mutate();
  };
  const error = confirm.error ?? send.error;

  return (
    <>
      <Alert icon={<IconGift size={20} />} title={`Get ${offer} free credits`} mb="xl">
        <Group justify="space-between" gap="sm">
          <Text size="sm">Confirm your email and try quizzes, flashcards and the AI tutor for free.</Text>
          <Button size="sm" onClick={open}>
            Confirm email
          </Button>
        </Group>
      </Alert>
      <FormModal opened={opened} onClose={() => setOpened(false)} title="Check your email">
        <Stack>
          <Text size="sm" c="dimmed">
            {send.data ? `We sent a 6-digit code to ${send.data.email}. It works for 15 minutes.` : "Enter the 6-digit code we emailed you."}
          </Text>
          <Group justify="center">
            <PinInput
              length={6}
              type="number"
              oneTimeCode
              getInputProps={index => (index === 0 ? { "data-autofocus": true } : {})}
              size="md"
              value={code}
              onChange={setCode}
              onComplete={value => confirm.mutate(value)}
              disabled={confirm.isPending}
              error={confirm.isError}
              aria-label="Email code"
            />
          </Group>
          {error && (
            <Text size="sm" c="red" ta="center" role="alert">
              {error.message}
            </Text>
          )}
          <Button variant="subtle" onClick={() => send.mutate()} loading={send.isPending}>
            Send a new code
          </Button>
        </Stack>
      </FormModal>
    </>
  );
}
