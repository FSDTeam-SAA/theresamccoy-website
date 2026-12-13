import type { Metadata } from "next";
import { getFaqItems } from "@/features/landing/components/landing-faq-section";
import { LandingFaq } from "@/features/landing/components/landing-faq";
import { faqJsonLd } from "@/features/landing/lib/faq";
import { SiteShell } from "@/features/site-pages/components/site-shell";
import { JsonLd } from "@/lib/json-ld";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description:
    "Answers to common questions about hiring a vetted bookkeeper, fees, privacy and getting listed on The Bookkeepers Marketplace.",
  path: "/faq",
});

export default async function Page() {
  const items = await getFaqItems();
  return (
    <SiteShell active={null}>
      <JsonLd data={faqJsonLd(items)} />
      <LandingFaq items={items} headingLevel={1} />
    </SiteShell>
  );
}
