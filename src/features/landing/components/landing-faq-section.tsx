import { fetchPageContent } from "@/features/marketplace/server";
import { faqFromSections } from "../lib/faq";
import { LandingFaq } from "./landing-faq";

/** Server wrapper: shows admin-managed FAQs (CMS `home` → `faq`), else the defaults. */
export async function LandingFaqSection() {
  const content = await fetchPageContent("home");
  return <LandingFaq items={faqFromSections(content?.sections) ?? undefined} />;
}
