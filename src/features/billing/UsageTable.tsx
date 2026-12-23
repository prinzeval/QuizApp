import { Card, Group, ScrollArea, Skeleton, Table, Text, Title } from "@mantine/core";
import { useUsage } from "../../hooks/billing.ts";
import { formatCredits } from "./currency.ts";

const FEATURES: Record<string, string> = {
  quiz: "Quizzes",
  flashcards: "Flashcards",
  studio: "Mind maps and image cards",
  tutor: "AI tutor",
  material: "Reading your files",
};

const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });

export function UsageTable() {
  const { data, isPending, isError, error } = useUsage();
  const total = data?.usage.reduce((sum, row) => sum + row.credits, 0) ?? 0;

  return (
    <Card component="section" aria-label="Usage" shadow="xs">
      <Group justify="space-between" align="baseline">
        <Title order={2}>Usage</Title>
        {data && (
          <Text size="sm" c="dimmed">
            {formatCredits(total)} credits in the last 30 days
          </Text>
        )}
      </Group>
      {isPending && <Skeleton h={80} mt="md" />}
      {isError && (
        <Text c="red" size="sm" mt="md">
          {error.message}
        </Text>
      )}
      {data?.usage.length === 0 && (
        <Text c="dimmed" mt="md">
          No credits used yet.
        </Text>
      )}
      {!!data?.usage.length && (
        <ScrollArea.Autosize mah={360} mt="md">
          <Table stickyHeader>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Date</Table.Th>
                <Table.Th>Used for</Table.Th>
                <Table.Th ta="right">Credits</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.usage.map(row => (
                <Table.Tr key={row.day + row.feature}>
                  <Table.Td>{formatDay(row.day)}</Table.Td>
                  <Table.Td>{FEATURES[row.feature] ?? "Other"}</Table.Td>
                  <Table.Td ta="right">{formatCredits(row.credits)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea.Autosize>
      )}
    </Card>
  );
}
