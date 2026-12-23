import { useEffect } from "react";
import { Alert, Button, Card, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { Link, useSearchParams } from "react-router-dom";
import { formatCredits } from "../features/billing/currency.ts";
import { PackPicker } from "../features/billing/PackPicker.tsx";
import { PaymentHistory } from "../features/billing/PaymentHistory.tsx";
import { UsageTable } from "../features/billing/UsageTable.tsx";
import { useBilling, useBuyCredits, useConfirmCheckout } from "../hooks/billing.ts";
import { usePageTitle } from "../hooks/usePageTitle.ts";

const LOW_BALANCE = 20;

export function BillingPage() {
  usePageTitle("Billing");
  const billing = useBilling();
  const { buy, opening, confirming } = useBuyCredits();
  const { mutate: confirmCheckout, isPending: confirmingReturn } = useConfirmCheckout();
  const [params, setParams] = useSearchParams();
  const returnedCheckout = params.get("checkout_id");

  // Back from Bachs' own page, used when its pop-up can't load.
  useEffect(() => {
    if (!returnedCheckout) return;
    confirmCheckout(returnedCheckout);
    setParams({}, { replace: true });
  }, [returnedCheckout, confirmCheckout, setParams]);

  return (
    <Stack gap="xl">
      <div>
        <Title order={1}>Billing</Title>
        <Text c="dimmed" mt={6}>
          Buy credits when you need them. No subscription, and they don’t expire.
        </Text>
      </div>

      <Card component="section" aria-label="Credit balance" shadow="xs">
        {billing.isPending ? (
          <Skeleton h={76} />
        ) : billing.data ? (
          <Group justify="space-between" align="flex-end">
            <div>
              <Text size="sm" c="dimmed">
                Credit balance
              </Text>
              <Text fz={44} fw={700} lh={1.2} data-testid="credit-balance">
                {formatCredits(billing.data.balance)}
              </Text>
              {billing.data.balance < LOW_BALANCE && (
                <Text size="sm" c="red">
                  {billing.data.balance === 0 ? "Add credits to use AI features." : "You’re running low."}
                </Text>
              )}
            </div>
            <Button component={Link} to="/pricing" variant="subtle">
              What credits cover
            </Button>
          </Group>
        ) : (
          <Alert color="red" title="Couldn’t load your balance">
            <Stack align="flex-start" gap="sm">
              {billing.error?.message}
              <Button variant="default" onClick={() => billing.refetch()} loading={billing.isFetching}>
                Try again
              </Button>
            </Stack>
          </Alert>
        )}
      </Card>

      <section aria-label="Buy credits">
        <Title order={2} mb="md">
          Buy credits
        </Title>
        {(confirming || confirmingReturn) && <Alert mb="md">Confirming your payment. This takes a few seconds…</Alert>}
        {billing.data && !billing.data.configured && (
          <Alert color="orange" mb="md">
            Payments aren’t available right now. Please check back soon.
          </Alert>
        )}
        <PackPicker action="Buy" onPick={buy} busy={opening} disabled={!billing.data?.configured} />
        <Text size="xs" c="dimmed" mt="sm">
          Secure payment by Bachs. The payment window shows our company name, Fufu Softwares Limited.
        </Text>
      </section>

      <UsageTable />
      <PaymentHistory />
    </Stack>
  );
}
