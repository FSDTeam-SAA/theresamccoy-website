import type { Metadata } from "next";
import { ContactPage } from "@/features/site-pages/pages/contact-page";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Questions about hiring a bookkeeper or joining the marketplace? Send The Bookkeepers Marketplace a message.",
  path: "/contact",
});

export default function Page() {
  return <ContactPage />;
}
