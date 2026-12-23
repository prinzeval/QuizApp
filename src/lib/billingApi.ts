import { request } from "./api.ts";

export interface Billing {
  balance: number;
  emailVerified: boolean;
  /** Free credits still on offer for confirming the email. */
  welcomeCredits: number;
  configured: boolean;
  admin: boolean;
}

export interface CreditPack {
  id: string;
  cents: number;
  credits: number;
}

/** `rates` is what one US dollar is worth per currency; `updated` is null when only USD is known. */
export interface Pricing {
  packs: CreditPack[];
  welcomeCredits: number;
  rates: Record<string, number>;
  updated: number | null;
}

export interface UsageRow {
  day: string;
  feature: string;
  credits: number;
}

export interface Payment {
  reference: string;
  amount: number;
  credits: number;
  creditedAt: string;
  reversedReason: "refund" | "dispute" | null;
  receiptUrl: string | null;
}

export interface Sale extends Omit<Payment, "receiptUrl"> {
  chargeId: string | null;
  name: string;
  email: string;
}

export interface Sales {
  sales: Sale[];
  /** Last 30 days. `revenue` is in cents, `aiCost` in dollars. */
  totals: { revenue: number; sales: number; aiCost: number };
  deepseekBalance: number | null;
  balances: { currency: string; available: number; pending: number }[] | null;
}

const post = (body?: object): RequestInit => ({ method: "POST", body: body && JSON.stringify(body) });

export const billingApi = {
  pricing: () => request<Pricing>("/auth/pricing"),
  status: () => request<Billing>("/app/billing"),
  usage: () => request<{ usage: UsageRow[] }>("/app/billing/usage"),
  payments: () => request<{ payments: Payment[] }>("/app/billing/payments"),
  checkout: (packId: string) => request<{ url: string; checkoutId: string }>("/app/billing/checkout", post({ packId })),
  confirm: (checkoutId: string) => request<{ credits: number }>("/app/billing/confirmation", post({ checkoutId })),
  sendEmailCode: () => request<{ email: string }>("/app/email/code", post()),
  confirmEmail: (code: string) => request<{ verified: true }>("/app/email/verification", post({ code })),
  sales: () => request<Sales>("/admin/sales"),
  refund: (reference: string) => request<{ reference: string }>(`/admin/sales/${reference}/refund`, post()),
};
