import { getSiteContact } from "@/features/site-pages/lib/site-contact";
import { FooterView, type FooterVariant } from "./footer-view";

/**
 * Site footer (server component). Contact details and social links come from
 * the CMS `contact` page; without them those lines are simply hidden.
 */
export async function LandingFooter(props: FooterVariant = {}) {
  return <FooterView {...props} contact={await getSiteContact()} />;
}
