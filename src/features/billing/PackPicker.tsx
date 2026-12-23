import { useState } from "react";
import { Alert, Anchor, Button, Card, Group, Select, SimpleGrid, Skeleton, Stack, Text } from "@mantine/core";
import { usePricing } from "../../hooks/billing.ts";
import type { CreditPack } from "../../lib/billingApi.ts";
import { currencyFor, formatEstimate, formatUsd } from "./currency.ts";

const PACKS: Record<string, { name: string; note: string }> = {
  starter: { name: "Starter", note: "For one course or exam" },
  plus: { name: "Plus", note: "For a full semester of study" },
  max: { name: "Max", note: "For heavy use across many subjects" },
};

interface PackPickerProps {
  action: string;
  onPick: (pack: CreditPack) => void;
  busy?: boolean;
  disabled?: boolean;
}

export function PackPicker({ action, onPick, busy = false, disabled = false }: PackPickerProps) {
  const pricing = usePricing();
  const [currency, setCurrency] = useState(() => currencyFor(navigator.language));
  const [picked, setPicked] = useState<string>();

  if (pricing.isPending) {
    return (
      <SimpleGrid cols={{ base: 1, sm: 3 }} aria-busy="true" aria-label="Loading prices">
        {[0, 1, 2].map(i => (
          <Skeleton key={i} h={210} radius="lg" />
        ))}
      </SimpleGrid>
    );
  }
  if (!pricing.data) {
    return (
      <Alert color="red" title="Couldn’t load prices">
        <Button variant="default" onClick={() => pricing.refetch()} loading={pricing.isFetching}>
          Try again
        </Button>
      </Alert>
    );
  }

  const { packs, rates, updated } = pricing.data;
  const rate = rates[currency];
  const names = new Intl.DisplayNames(undefined, { type: "currency" });

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        {packs.map(pack => (
          <Card key={pack.id} shadow="xs">
            <Stack gap="md" h="100%" justify="space-between">
              <div>
                <Text fw={600}>{PACKS[pack.id]?.name ?? pack.id}</Text>
                <Text size="sm" c="dimmed">
                  {PACKS[pack.id]?.note}
                </Text>
                <Group gap={8} align="baseline" mt="md">
                  <Text fz={34} fw={700} lh={1}>
                    {formatUsd(pack.cents)}
                  </Text>
                  {currency !== "USD" && rate && (
                    <Text size="sm" c="dimmed">
                      about {formatEstimate(pack.cents, currency, rate)}
                    </Text>
                  )}
                </Group>
                <Text mt={6}>{pack.credits.toLocaleString()} credits</Text>
              </div>
              <Button
                fullWidth
                variant={pack.id === "plus" ? "filled" : "default"}
                disabled={disabled || busy}
                loading={busy && picked === pack.id}
                aria-label={`${action} ${PACKS[pack.id]?.name ?? pack.id}, ${formatUsd(pack.cents)}`}
                onClick={() => {
                  setPicked(pack.id);
                  onPick(pack);
                }}
              >
                {action}
              </Button>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
      {updated && (
        <Group justify="space-between" align="center" gap="sm">
          <Text size="xs" c="dimmed" maw={460}>
            Prices are in US dollars. Local amounts are estimates, and your bank may add a fee.{" "}
            <Anchor size="xs" href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
              Rates by Exchange Rate API
            </Anchor>
          </Text>
          <Select
            searchable
            allowDeselect={false}
            size="xs"
            w={220}
            aria-label="Show prices in"
            value={rate ? currency : "USD"}
            onChange={value => value && setCurrency(value)}
            data={Object.keys(rates)
              .sort()
              .map(code => ({ value: code, label: `${code} · ${names.of(code)}` }))}
          />
        </Group>
      )}
    </Stack>
  );
}
