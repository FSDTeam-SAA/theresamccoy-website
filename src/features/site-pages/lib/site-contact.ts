import { fetchPageContent } from "@/features/marketplace/server";
import { contactFromSections, type SiteContact } from "./cms";

/**
 * Site-wide contact details and social links (CMS `contact` page). Server
 * only; empty while the page is unpublished or the API is unreachable.
 */
export async function getSiteContact(): Promise<SiteContact> {
  return contactFromSections((await fetchPageContent("contact"))?.sections);
}
