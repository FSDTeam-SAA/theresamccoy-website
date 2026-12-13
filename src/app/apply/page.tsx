import type { Metadata } from "next";
import { ApplyPage } from "@/features/site-pages/pages/apply-page";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Apply as a Bookkeeper",
  description:
    "Become a verified, approved bookkeeping professional: apply, complete the assessment, training and mentoring, and join the marketplace.",
  path: "/apply",
});

export default function Page() {
  return <ApplyPage />;
}
