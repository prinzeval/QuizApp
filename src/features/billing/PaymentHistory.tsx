import { Anchor, Card, Skeleton, Table, Text, Title } from "@mantine/core";
import { usePayments } from "../../hooks/billing.ts";
import { formatUsd } from "./currency.ts";
import { PaymentStatus } from "./PaymentStatus.tsx";

export function PaymentHistory() {
  const { data, isPending, isError, error } = usePayments();

  return (
    <Card component="section" aria-label="Payment history" shadow="xs">
      <Title order={2}>Payment history</Title>
      {isPending && <Skeleton h={80} mt="md" />}
      {isError && (
        <Text c="red" size="sm" mt="md">
          {error.message}
        </Text>
      )}
      {data?.payments.length === 0 && (
        <Text c="dimmed" mt="md">
          No payments yet.
        </Text>
      )}
      {!!data?.payments.length && (
        <Table.ScrollContainer minWidth={480} mt="md">
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Date</Table.Th>
                <Table.Th>Credits</Table.Th>
                <Table.Th>Amount</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Receipt</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.payments.map(payment => (
                <Table.Tr key={payment.reference}>
                  <Table.Td>{new Date(payment.creditedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</Table.Td>
                  <Table.Td>{payment.credits.toLocaleString()}</Table.Td>
                  <Table.Td>{formatUsd(payment.amount)}</Table.Td>
                  <Table.Td>
                    <PaymentStatus reason={payment.reversedReason} />
                  </Table.Td>
                  <Table.Td ta="right">
                    {payment.receiptUrl ? (
                      <Anchor size="sm" href={payment.receiptUrl} target="_blank" rel="noreferrer">
                        View
                      </Anchor>
                    ) : (
                      <Text size="sm" c="dimmed">
                        Emailed
                      </Text>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </Card>
  );
}
