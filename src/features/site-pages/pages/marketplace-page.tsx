import { Certification } from "@/features/landing/components/training";
import { parseFilters, toApiParams } from "@/features/marketplace/lib/filters";
import { fetchBookkeepers } from "@/features/marketplace/server";
import type { BookkeeperPage } from "@/features/marketplace/types";
import { MarketplaceTiers } from "../components/marketplace-tiers";
import { MarketplaceBrowser } from "../components/marketplace-browser";
import { SiteShell } from "../components/site-shell";

type SearchParams = Record<string, string | string[] | undefined>;

export async function MarketplacePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filters = parseFilters(searchParams);
  let result: BookkeeperPage = {
    data: [],
    meta: { page: 1, limit: 10, total: 0 },
  };
  let failed = false;
  try {
    result = await fetchBookkeepers(toApiParams(filters));
  } catch {
    failed = true;
  }
  return (
    <SiteShell active="Marketplace" header={false}>
      <MarketplaceBrowser result={result} filters={filters} failed={failed} />
      <Certification />
      <MarketplaceTiers />
    </SiteShell>
  );
}
