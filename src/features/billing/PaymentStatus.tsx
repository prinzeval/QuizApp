import { Badge } from "@mantine/core";
import type { Payment } from "../../lib/billingApi.ts";

export function PaymentStatus({ reason }: { reason: Payment["reversedReason"] }) {
  if (reason === "refund") return <Badge variant="light" color="gray">Refunded</Badge>;
  if (reason === "dispute") return <Badge variant="light" color="red">Disputed</Badge>;
  return <Badge variant="light" color="green">Paid</Badge>;
}
