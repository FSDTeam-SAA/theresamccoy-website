import type { Metadata } from "next";
import { TrainingPage } from "@/features/site-pages/pages/training-page";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Training",
  description:
    "Bookkeeper training built around your assessment score: Marketplace Ready, Certified and Elite paths plus industry specialization tracks.",
  path: "/training",
});

export default function Page() {
  return <TrainingPage />;
}
