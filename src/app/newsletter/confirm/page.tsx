import type { Metadata } from "next";
import Link from "next/link";
import { consumeNewsletterToken } from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";

export const metadata: Metadata = {
  title: "Confirm subscription | The Bookkeepers Marketplace",
  robots: { index: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const result = await consumeNewsletterToken(
    "confirm",
    (await searchParams).token,
  );
  return (
    <SiteShell active="Blog">
      <section className="mx-auto flex max-w-[640px] flex-col items-start gap-4 px-4 py-20 sm:px-6">
        <h1 className="text-[34px] font-semibold text-[#102a2b]">
          {result.ok ? "You’re subscribed" : "We couldn’t confirm that"}
        </h1>
        <p
          role={result.ok ? "status" : "alert"}
          className="text-[17px] text-[#4d5a6d]"
        >
          {result.ok
            ? "Thanks for confirming. You’ll hear from us soon."
            : result.message}
        </p>
        <Link href="/" className="underline">
          Back to the home page
        </Link>
      </section>
    </SiteShell>
  );
}
