import type { PublicBookkeeper } from "../types";

/** Software shown as filter options / chips: backend filter value → fields + label. */
export const SOFTWARE = [
  {
    value: "quickbooks",
    label: "QuickBooks",
    fields: ["quiceBooksOnline", "quickBooksDesktop"],
  },
  { value: "xero", label: "Xero", fields: ["xero"] },
  { value: "freshbooks", label: "FreshBooks", fields: ["freshBooks"] },
  { value: "wave", label: "Wave", fields: ["waveAccounting"] },
  { value: "excel", label: "Excel", fields: ["excelSheets"] },
  { value: "bill", label: "Bill.com", fields: ["billMemo"] },
  { value: "gusto", label: "Gusto", fields: ["gusto"] },
] as const;

const NONE = new Set(["", "none", "no", "n/a", "na"]);
const hasLevel = (value: unknown) =>
  typeof value === "string" && !NONE.has(value.trim().toLowerCase());

export function fullName(b: Pick<PublicBookkeeper, "firstName" | "lastName">) {
  return (
    [b.firstName, b.lastName].filter(Boolean).join(" ").trim() || "Bookkeeper"
  );
}

export function location(b: Pick<PublicBookkeeper, "city" | "state">) {
  return [b.city, b.state].filter(Boolean).join(", ");
}

/** Software the bookkeeper actually uses (proficiency other than none). */
export function softwareUsed(b: PublicBookkeeper): string[] {
  return SOFTWARE.filter((item) =>
    item.fields.some((field) =>
      hasLevel((b as Record<string, unknown>)[field]),
    ),
  ).map((item) => item.label);
}

/** Chips for the card: software first, then skills/specializations, deduplicated. */
export function expertise(b: PublicBookkeeper, max = 8): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of [
    ...softwareUsed(b),
    ...(b.specializations ?? []),
    ...(b.skills ?? []),
    ...(b.bookkeepingselect ?? []),
  ]) {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item.trim());
    if (out.length === max) break;
  }
  return out;
}

/** One-line summary: the tagline, else the start of the bio. */
export function summary(b: PublicBookkeeper, max = 140): string {
  const text = (b.profileTagline || b.professionalBio || "").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function isAvailable(b: Pick<PublicBookkeeper, "availability">) {
  const value = (b.availability ?? "").trim().toLowerCase();
  return (
    Boolean(value) && !/(unavailable|not available|busy|booked)/.test(value)
  );
}

export function formatRating(value: number) {
  return value > 0 ? value.toFixed(1) : "—";
}
