import { fetchPageContent } from "@/features/marketplace/server";
import { resolveFaq } from "../lib/faq";
import { LandingFaq } from "./landing-faq";

/** Admin-managed FAQs: CMS `faq` → `faq`, else `home` → `faq`, else the defaults. */
export async function getFaqItems() {
  const [faq, home] = await Promise.all([
    fetchPageContent("faq"),
    fetchPageContent("home"),
  ]);
  return resolveFaq(faq?.sections, home?.sections);
}

/** Server wrapper for the FAQ accordion used on the home, contact and profile pages. */
export async function LandingFaqSection() {
  return <LandingFaq items={await getFaqItems()} />;
}
