/**
 * Marketplace filters <-> URL search params <-> backend query.
 * The URL is the single source of truth, so results are shareable and the
 * server can render them (SEO) before any client code runs.
 */
export const SORTS = [
  { key: "newest", label: "Newest", sortBy: "createdAt", sortOrder: "desc" },
  {
    key: "experience",
    label: "Years Experience",
    sortBy: "yearsOfExperience",
    sortOrder: "desc",
  },
  {
    key: "rate_asc",
    label: "Hourly Rate: Low to High",
    sortBy: "hourlyRate",
    sortOrder: "asc",
  },
  {
    key: "rate_desc",
    label: "Hourly Rate: High to Low",
    sortBy: "hourlyRate",
    sortOrder: "desc",
  },
] as const;

/** Figma filter labels → short keywords (the API does a partial match). */
export const INDUSTRIES = [
  { label: "E-commerce & Retail", value: "E-commerce" },
  { label: "SaaS & Technology", value: "SaaS" },
  { label: "Real Estate & Property", value: "Real Estate" },
  { label: "Healthcare & Allied Health", value: "Healthcare" },
  { label: "Non-profits & Charities", value: "Non-profit" },
  { label: "Construction & Trades", value: "Construction" },
] as const;

export const CERTIFICATIONS = [
  { label: "Xero Certified", value: "Xero" },
  { label: "QuickBooks ProAdvisor", value: "QuickBooks" },
  { label: "MYOB Certified", value: "MYOB" },
  { label: "BAS Agent", value: "BAS Agent" },
  { label: "Certified Payroll Professional", value: "Payroll" },
] as const;

export const EXPERIENCE = [
  { label: "Any", value: "" },
  { label: "3yr+", value: "3" },
  { label: "5yr+", value: "5" },
  { label: "8yr+", value: "8" },
] as const;

export type MarketplaceFilters = {
  q: string;
  industry: string;
  software: string;
  certification: string;
  minExperience: string;
  sort: (typeof SORTS)[number]["key"];
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/** Parses untrusted URL params into known, bounded filter values. */
export function parseFilters(raw: Raw): MarketplaceFilters {
  const sort = SORTS.find((s) => s.key === one(raw.sort))?.key ?? "newest";
  const page = Number.parseInt(one(raw.page), 10);
  const minExperience = one(raw.minExperience);
  return {
    q: one(raw.q).slice(0, 100),
    industry: one(raw.industry).slice(0, 60),
    software: one(raw.software).slice(0, 30),
    certification: one(raw.certification).slice(0, 60),
    minExperience: EXPERIENCE.some((e) => e.value === minExperience)
      ? minExperience
      : "",
    sort,
    page: Number.isSafeInteger(page) && page > 0 && page <= 1000 ? page : 1,
  };
}

/** Backend query for `GET /bookkeeper`. */
export function toApiParams(filters: MarketplaceFilters) {
  const sort = SORTS.find((s) => s.key === filters.sort)!;
  return {
    searchTerm: filters.q || undefined,
    industry: filters.industry || undefined,
    software: filters.software || undefined,
    certification: filters.certification || undefined,
    minExperience: filters.minExperience || undefined,
    sortBy: sort.sortBy,
    sortOrder: sort.sortOrder,
    page: filters.page,
  };
}

const DEFAULTS: MarketplaceFilters = {
  q: "",
  industry: "",
  software: "",
  certification: "",
  minExperience: "",
  sort: "newest",
  page: 1,
};

/** Query string for the page URL; defaults are omitted to keep URLs clean. */
export function toSearchParams(filters: MarketplaceFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULTS) as (keyof MarketplaceFilters)[]) {
    const value = filters[key];
    if (value !== DEFAULTS[key]) params.set(key, String(value));
  }
  return params;
}

export const hasActiveFilters = (filters: MarketplaceFilters) =>
  Boolean(
    filters.q ||
    filters.industry ||
    filters.software ||
    filters.certification ||
    filters.minExperience,
  );
