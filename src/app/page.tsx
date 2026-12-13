import type { Metadata } from "next";
import { LandingPage } from "@/features/landing";
import { openGraph, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const title = `${SITE_NAME} | MyCPA OnCall`;

export const metadata: Metadata = {
  title,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: openGraph({ title, description: SITE_DESCRIPTION, url: "/" }),
};

export default function Home() {
  return <LandingPage />;
}
