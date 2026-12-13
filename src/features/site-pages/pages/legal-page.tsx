import type { Metadata } from "next";
import Link from "next/link";
import { fetchPageContent } from "@/features/marketplace/server";
import { Markdown } from "@/lib/markdown";
import { pageMetadata } from "@/lib/site";
import { SiteShell } from "../components/site-shell";
import { legalFromSections } from "../lib/cms";
import { getSiteContact } from "../lib/site-contact";

export type LegalKind = "privacy" | "terms";

const PAGES: Record<LegalKind, { title: string; description: string }> = {
  privacy: {
    title: "Privacy Policy",
    description:
      "How The Bookkeepers Marketplace collects, uses and protects your personal information.",
  },
  terms: {
    title: "Terms of Service",
    description:
      "The terms that apply when you use The Bookkeepers Marketplace website and services.",
  },
};

async function legalContent(kind: LegalKind) {
  return legalFromSections((await fetchPageContent(kind))?.sections);
}

/** Kept out of search results until the CMS page is published. */
export async function legalMetadata(kind: LegalKind): Promise<Metadata> {
  const page = PAGES[kind];
  const content = await legalContent(kind);
  const metadata = pageMetadata({
    title: content?.title ?? page.title,
    description: page.description,
    path: `/${kind}`,
  });
  return content
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } };
}

/** Privacy policy / terms: CMS `privacy` or `terms` → `body` (Markdown). */
export async function LegalPage({ kind }: { kind: LegalKind }) {
  const [content, { details }] = await Promise.all([
    legalContent(kind),
    getSiteContact(),
  ]);
  return (
    <SiteShell active={null}>
      <article className="mx-auto w-full max-w-[760px] px-4 py-16 sm:px-6">
        <h1 className="text-[34px] leading-tight font-semibold text-[#102a2b] sm:text-[44px]">
          {content?.title ?? PAGES[kind].title}
        </h1>
        {content ? (
          <Markdown
            source={content.body}
            className="mt-8 flex flex-col gap-4 text-[17px] leading-relaxed text-[#1f2d2e] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#063231] [&_blockquote]:pl-4 [&_h2]:mt-4 [&_h2]:text-[26px] [&_h2]:font-semibold [&_h3]:text-[21px] [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
          />
        ) : (
          <p className="mt-6 text-[17px] text-[#4d5a6d]">
            This page is being prepared. In the meantime, contact us at{" "}
            {details.email ? (
              <a href={`mailto:${details.email}`} className="underline">
                {details.email}
              </a>
            ) : (
              <Link href="/contact" className="underline">
                our contact page
              </Link>
            )}{" "}
            with any questions.
          </p>
        )}
      </article>
    </SiteShell>
  );
}
