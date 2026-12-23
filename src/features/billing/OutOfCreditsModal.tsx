import { useEffect, useState } from "react";
import { Button, Group, Modal, Text } from "@mantine/core";
import { useNavigate } from "react-router-dom";
import { useBilling, useRefreshBilling } from "../../hooks/billing.ts";
import { onPaymentRequired } from "../../lib/api.ts";

/** Opens whenever the server says an action needs credits (402). */
export function OutOfCreditsModal() {
  const [opened, setOpened] = useState(false);
  const billing = useBilling();
  const refresh = useRefreshBilling();
  const navigate = useNavigate();

  useEffect(() => {
    onPaymentRequired(() => {
      setOpened(true);
      void refresh();
    });
    return () => onPaymentRequired(null);
  });

  const free = billing.data && !billing.data.emailVerified ? billing.data.welcomeCredits : 0;

  return (
    <Modal opened={opened} onClose={() => setOpened(false)} title="You’re out of credits" zIndex={400}>
      <Text>
        {free > 0
          ? `Confirm your email to get ${free} free credits, or buy a pack.`
          : "Buy a credit pack to keep making quizzes and using the AI tutor. Everything you’ve already made is still here."}
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={() => setOpened(false)}>
          Not now
        </Button>
        <Button
          onClick={() => {
            setOpened(false);
            navigate("/billing");
          }}
        >
          {free > 0 ? "Get credits" : "Buy credits"}
        </Button>
      </Group>
    </Modal>
  );
}
