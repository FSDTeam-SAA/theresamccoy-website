import type { Metadata } from "next";
import { MarketplacePage } from "@/features/site-pages/pages/marketplace-page";

export const metadata: Metadata = {
  title: "Find a Bookkeeper | The Bookkeepers Marketplace",
  description:
    "Browse vetted, assessed and certified bookkeepers. Filter by industry, software, certification and experience.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <MarketplacePage searchParams={await searchParams} />;
}
