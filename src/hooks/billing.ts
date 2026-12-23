import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext.tsx";
import { openCheckout } from "../features/billing/openCheckout.ts";
import { billingApi, type CreditPack } from "../lib/billingApi.ts";
import { notify } from "../notify.ts";

const BILLING = ["billing"];

export function useBilling() {
  const { user } = useAuth();
  return useQuery({ queryKey: [...BILLING, "status", user?.id], queryFn: billingApi.status, enabled: !!user, staleTime: 10_000, refetchInterval: 60_000 });
}

export function usePricing() {
  return useQuery({ queryKey: ["pricing"], queryFn: billingApi.pricing, staleTime: 3_600_000 });
}

export function useUsage() {
  const { user } = useAuth();
  return useQuery({ queryKey: [...BILLING, "usage", user?.id], queryFn: billingApi.usage });
}

export function usePayments() {
  const { user } = useAuth();
  return useQuery({ queryKey: [...BILLING, "payments", user?.id], queryFn: billingApi.payments });
}

export function useRefreshBilling() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: BILLING });
}

/** Adds the credits for a paid checkout. Bachs can take a few seconds to confirm a payment. */
export function useConfirmCheckout() {
  const refresh = useRefreshBilling();
  return useMutation({
    mutationFn: billingApi.confirm,
    retry: 5,
    retryDelay: 1500,
    onSuccess: ({ credits }) => notify(`${credits.toLocaleString()} credits added. Happy studying!`),
    onError: error => notify(error.message, "info"),
    onSettled: refresh,
  });
}

export function useBuyCredits() {
  const refresh = useRefreshBilling();
  const confirm = useConfirmCheckout();
  const checkout = useMutation({
    mutationFn: async (pack: CreditPack) => {
      const { url, checkoutId } = await billingApi.checkout(pack.id);
      await openCheckout(url, {
        onPaid: () => confirm.mutate(checkoutId),
        onClosed: () => void billingApi.confirm(checkoutId).then(refresh).catch(() => {}),
        onError: () => notify("The payment window had a problem. Please try again.", "error"),
      });
    },
    onError: error => notify(error.message, "error"),
  });
  return { buy: checkout.mutate, opening: checkout.isPending, confirming: confirm.isPending };
}
