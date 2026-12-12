import Link from "next/link";
import { fetchPageContent } from "@/features/marketplace/server";
import { SiteShell } from "../components/site-shell";

type Service = { title: string; description: string };

/** Shown until an admin publishes a `services` page in the CMS (section key `services`). */
export const DEFAULT_SERVICES: Service[] = [
  {
    title: "Monthly bookkeeping",
    description:
      "Categorised transactions, reconciled accounts and clean books every month, so you always know where you stand.",
  },
  {
    title: "Cleanup and catch-up",
    description:
      "Behind on your books? A vetted bookkeeper brings your records up to date and ready for your accountant.",
  },
  {
    title: "Payroll support",
    description:
      "Payroll runs, filings and records handled accurately and on time.",
  },
  {
    title: "Accounts payable and receivable",
    description:
      "Bills paid and invoices chased, with clear reporting on cash coming in and going out.",
  },
  {
    title: "Software setup and training",
    description:
      "QuickBooks, Xero and more, set up properly with a chart of accounts that fits your business.",
  },
  {
    title: "Financial reporting",
    description:
      "Monthly profit and loss, balance sheet and cash-flow reports you can actually read.",
  },
];

type Section = {
  key: string;
  title?: string;
  description?: string;
  items?: { title?: string; description?: string }[];
};

export function servicesFromSections(sections?: Section[]): {
  heading: string;
  intro: string;
  items: Service[];
} {
  const section = sections?.find((s) => s.key === "services");
  const items = (section?.items ?? []).flatMap((i) =>
    i.title?.trim() && i.description?.trim()
      ? [{ title: i.title.trim(), description: i.description.trim() }]
      : [],
  );
  return {
    heading: section?.title?.trim() || "Services",
    intro:
      section?.description?.trim() ||
      "Every bookkeeper in our marketplace is assessed, trained and approved, so you can hire with confidence.",
    items: items.length ? items : DEFAULT_SERVICES,
  };
}

export async function ServicesPage() {
  const content = await fetchPageContent("services");
  const { heading, intro, items } = servicesFromSections(content?.sections);
  return (
    <SiteShell active="Marketplace">
      <section className="mx-auto w-full max-w-[1100px] px-4 py-16 sm:px-6">
        <h1 className="text-[38px] font-semibold text-[#102a2b] sm:text-[52px]">
          {heading}
        </h1>
        <p className="mt-3 mb-10 max-w-[680px] text-[18px] text-[#4d5a6d]">
          {intro}
        </p>
        <ul
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Services"
        >
          {items.map((service) => (
            <li
              key={service.title}
              className="rounded-2xl border border-[#e3eae7] bg-white p-6 shadow-sm"
            >
              <h2 className="text-[20px] font-semibold text-[#102a2b]">
                {service.title}
              </h2>
              <p className="mt-2 text-[16px] leading-relaxed text-[#4d5a6d]">
                {service.description}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            href="/marketplace"
            className="rounded-lg bg-[#063231] px-6 py-3 text-[16px] font-medium text-white"
          >
            Find a bookkeeper
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-[#063231] px-6 py-3 text-[16px] font-medium text-[#063231]"
          >
            Talk to us
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
