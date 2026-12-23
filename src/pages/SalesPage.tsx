import { useState } from "react";
import { Alert, Anchor, Button, Card, Group, Modal, SimpleGrid, Skeleton, Stack, Table, Text, Title } from "@mantine/core";
import { IconAlertTriangle, IconExternalLink } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatUsd } from "../features/billing/currency.ts";
import { PaymentStatus } from "../features/billing/PaymentStatus.tsx";
import { usePageTitle } from "../hooks/usePageTitle.ts";
import { billingApi, type Sale, type Sales } from "../lib/billingApi.ts";
import { notify } from "../notify.ts";

const SALES_KEY = ["admin", "sales"];
const LOW_DEEPSEEK = 5;
const BACHS_DASHBOARD = "https://app.bachs.io";

const money = (amount: number, currency = "USD") => new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);

export function SalesPage() {
  usePageTitle("Sales");
  const { data, isPending, error, refetch, isFetching } = useQuery({ queryKey: SALES_KEY, queryFn: billingApi.sales, refetchInterval: 60_000 });

  return (
    <Stack gap="xl">
      <div>
        <Title order={1}>Sales</Title>
        <Text c="dimmed" mt={6}>
          What you’ve earned, what AI costs you, and your payouts. Only admins can see this page.
        </Text>
      </div>
      {isPending ? (
        <Skeleton h={320} radius="lg" aria-label="Loading sales" />
      ) : data ? (
        <>
          {data.deepseekBalance !== null && data.deepseekBalance < LOW_DEEPSEEK && (
            <Alert color="orange" icon={<IconAlertTriangle size={20} />} title={`DeepSeek has ${money(data.deepseekBalance)} left`}>
              Quizzes and the tutor stop for everyone when it reaches zero.{" "}
              <Anchor size="sm" href="https://platform.deepseek.com/top_up" target="_blank" rel="noreferrer">
                Top up DeepSeek
              </Anchor>
            </Alert>
          )}
          <Totals data={data} />
          <Payouts balances={data.balances} />
          <SalesTable sales={data.sales} />
        </>
      ) : (
        <Alert color="red" title="Couldn’t open sales">
          <Stack align="flex-start" gap="sm">
            {error?.message}
            <Button variant="default" onClick={() => refetch()} loading={isFetching}>
              Try again
            </Button>
          </Stack>
        </Alert>
      )}
    </Stack>
  );
}

function Totals({ data: { totals, deepseekBalance } }: { data: Sales }) {
  const stats = [
    { label: "Revenue, 30 days", value: formatUsd(totals.revenue), note: "Before Bachs fees" },
    { label: "Sales, 30 days", value: totals.sales.toLocaleString(), note: "Refunds not counted" },
    { label: "AI cost, 30 days", value: money(totals.aiCost), note: "Includes free credits" },
    { label: "DeepSeek balance", value: deepseekBalance === null ? "Unknown" : money(deepseekBalance), note: "Check Gemini in Google AI Studio" },
  ];
  return (
    <SimpleGrid cols={{ base: 2, md: 4 }}>
      {stats.map(({ label, value, note }) => (
        <Card key={label} shadow="xs">
          <Text size="sm" c="dimmed">
            {label}
          </Text>
          <Text fz={26} fw={700}>
            {value}
          </Text>
          <Text size="xs" c="dimmed">
            {note}
          </Text>
        </Card>
      ))}
    </SimpleGrid>
  );
}

function Payouts({ balances }: { balances: Sales["balances"] }) {
  return (
    <Card component="section" aria-label="Payouts" shadow="xs">
      <Group justify="space-between">
        <Title order={2}>Payouts</Title>
        <Button component="a" href={BACHS_DASHBOARD} target="_blank" rel="noreferrer" rightSection={<IconExternalLink size={16} />}>
          Withdraw in Bachs
        </Button>
      </Group>
      {balances ? (
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Currency</Table.Th>
              <Table.Th ta="right">Ready to withdraw</Table.Th>
              <Table.Th ta="right">On the way</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {balances.map(({ currency, available, pending }) => (
              <Table.Tr key={currency}>
                <Table.Td>{currency}</Table.Td>
                <Table.Td ta="right">{money(available, currency)}</Table.Td>
                <Table.Td ta="right">{money(pending, currency)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      ) : (
        <Text c="dimmed" mt="md">
          Couldn’t read your Bachs balance right now.
        </Text>
      )}
      <Text size="xs" c="dimmed" mt="sm">
        This is your whole Bachs account, including anything else you sell there.
      </Text>
    </Card>
  );
}

function SalesTable({ sales }: { sales: Sale[] }) {
  const queryClient = useQueryClient();
  const [refunding, setRefunding] = useState<Sale | null>(null);
  const refund = useMutation({
    mutationFn: (sale: Sale) => billingApi.refund(sale.reference),
    onSuccess: () => notify("Refund started"),
    onError: error => notify(error.message, "error"),
    onSettled: () => {
      setRefunding(null);
      void queryClient.invalidateQueries({ queryKey: SALES_KEY });
    },
  });

  return (
    <Card component="section" aria-label="Recent sales" shadow="xs">
      <Title order={2}>Recent sales</Title>
      {sales.length === 0 ? (
        <Text c="dimmed" mt="md">
          No sales yet. They show up here as soon as someone pays.
        </Text>
      ) : (
        <Table.ScrollContainer minWidth={640} mt="md">
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Date</Table.Th>
                <Table.Th>Customer</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {sales.map(sale => (
                <Table.Tr key={sale.reference}>
                  <Table.Td>{new Date(sale.creditedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {sale.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {sale.email}
                    </Text>
                  </Table.Td>
                  <Table.Td>{formatUsd(sale.amount)}</Table.Td>
                  <Table.Td>
                    <PaymentStatus reason={sale.reversedReason} />
                  </Table.Td>
                  <Table.Td ta="right">
                    {!sale.reversedReason && (
                      <Button size="xs" variant="default" onClick={() => setRefunding(sale)}>
                        Refund
                      </Button>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
      <Modal opened={!!refunding} onClose={() => setRefunding(null)} title={`Refund ${refunding ? formatUsd(refunding.amount) : ""}?`}>
        <Text>
          {refunding?.name} gets their money back, and any credits they haven’t used from this pack are removed. This can’t be undone.
        </Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={() => setRefunding(null)}>
            Cancel
          </Button>
          <Button color="red" loading={refund.isPending} onClick={() => refunding && refund.mutate(refunding)}>
            Refund
          </Button>
        </Group>
      </Modal>
    </Card>
  );
}
