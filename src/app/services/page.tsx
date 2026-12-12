import type { Metadata } from "next";
import { ServicesPage } from "@/features/site-pages/pages/services-page";

export const metadata: Metadata = {
  title: "Services | The Bookkeepers Marketplace",
  description:
    "Monthly bookkeeping, cleanup, payroll, reporting and more from vetted professionals.",
};

export default function Page() {
  return <ServicesPage />;
}
