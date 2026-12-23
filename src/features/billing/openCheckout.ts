import { loadBachs } from "@bachs/js";

interface CheckoutHandlers {
  onPaid: () => void;
  /** Closed without a success event. They may still have paid just before closing. */
  onClosed: () => void;
  onError: () => void;
}

/** Opens the Bachs checkout on top of the page, or as a full page if its script is blocked. */
export async function openCheckout(url: string, { onPaid, onClosed, onError }: CheckoutHandlers): Promise<void> {
  const bachs = await loadBachs().catch(() => null);
  if (!bachs) {
    window.location.assign(url);
    return;
  }

  let paid = false;
  await bachs.Checkout.open({
    checkoutUrl: url,
    onEvent: ({ type }) => {
      if (type === "checkout.completed") {
        paid = true;
        onPaid();
      } else if (type === "checkout.closed" && !paid) onClosed();
      else if (type === "checkout.error") onError();
    },
  });
}
