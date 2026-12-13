import type { Metadata } from "next";
import { AboutPage } from "@/features/site-pages/pages/about-page";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "How The Bookkeepers Marketplace assesses, trains and approves bookkeeping professionals, and the values behind the platform.",
  path: "/about",
});

export default function Page() {
  return <AboutPage />;
}
