const EURO_REGIONS = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK";

const REGION_CURRENCY: Record<string, string> = {
  AE: "AED", AU: "AUD", BR: "BRL", CA: "CAD", CH: "CHF", CN: "CNY", DK: "DKK", EG: "EGP", GB: "GBP", GH: "GHS", ID: "IDR", IN: "INR", JP: "JPY",
  KE: "KES", KR: "KRW", MA: "MAD", MX: "MXN", MY: "MYR", NG: "NGN", NO: "NOK", NZ: "NZD", PH: "PHP", PK: "PKR", PL: "PLN", SA: "SAR", SE: "SEK",
  SG: "SGD", TH: "THB", TR: "TRY", TZ: "TZS", UA: "UAH", UG: "UGX", VN: "VND", ZA: "ZAR",
  ...Object.fromEntries(EURO_REGIONS.split(" ").map(region => [region, "EUR"])),
};

/** The currency a browser language suggests ("en-GB" → GBP), or USD. */
export function currencyFor(language: string): string {
  try {
    return REGION_CURRENCY[new Intl.Locale(language).region ?? ""] ?? "USD";
  } catch {
    return "USD";
  }
}

export const formatUsd = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);

/** A rounded local price such as "€9.20" or "₦15,100". */
export const formatEstimate = (cents: number, currency: string, rate: number) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency, maximumSignificantDigits: 3 }).format((cents / 100) * rate);

export const formatCredits = (credits: number) =>
  credits > 0 && credits < 0.1 ? "<0.1" : credits.toLocaleString(undefined, { maximumFractionDigits: credits < 10 ? 1 : 0 });
