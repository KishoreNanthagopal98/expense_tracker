const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "INR";

export const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 2,
});

/** Formats a typed amount with Indian grouping: 100000 → 1,00,000. */
export function formatIndianAmount(raw: string): string {
  const cleaned = raw.replace(/,/g, "").replace(/[^\d.]/g, "");
  if (!cleaned) return "";

  const dot = cleaned.indexOf(".");
  const whole = dot === -1 ? cleaned : cleaned.slice(0, dot);
  const fraction = dot === -1 ? null : cleaned.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  const digits = whole.replace(/^0+(?=\d)/, "");
  const grouped = digits ? Number(digits).toLocaleString("en-IN") : whole.includes("0") ? "0" : "";

  if (fraction === null) return grouped;
  return `${grouped || "0"}.${fraction}`;
}

/** Plain number for totals and the database. Commas are display-only. */
export function parseIndianAmount(value: unknown): number {
  if (typeof value === "number") return value;
  return Number(String(value ?? "").replace(/,/g, "").trim());
}
