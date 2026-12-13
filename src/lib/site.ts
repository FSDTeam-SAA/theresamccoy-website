import type { Metadata } from "next";

/** Site-wide identity used for metadata, structured data and share links. */
export const SITE_NAME = "The Bookkeepers Marketplace";

export const SITE_DESCRIPTION =
  "Connect with assessed, trained, and approved bookkeeping professionals through MyCPA OnCall.";

/** Served by `src/app/opengraph-image.tsx`. */
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

const LOCAL_SITE = "http://localhost:3000";

/**
 * Absolute URL on this site, from `NEXT_PUBLIC_WEBSITE_URL` (falls back to
 * localhost when unset or not an http(s) URL). `path` should start with `/`.
 */
export function siteUrl(path = ""): string {
  let base = LOCAL_SITE;
  try {
    const url = new URL(process.env.NEXT_PUBLIC_WEBSITE_URL || LOCAL_SITE);
    if (url.protocol === "https:" || url.protocol === "http:")
      base = `${url.origin}${url.pathname}`.replace(/\/+$/, "");
  } catch {
    // keep the local fallback
  }
  return `${base}${path}`;
}

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/**
 * Open Graph defaults. Metadata merges shallowly, so a page that sets its own
 * `openGraph` must spread these to keep the site name and default image.
 */
export function openGraph(fields: Partial<OpenGraph> = {}): OpenGraph {
  return {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [DEFAULT_OG_IMAGE],
    ...fields,
  } as OpenGraph;
}

/** schema.org `Organization` for the home page; `sameAs` = social profile URLs. */
export function organizationJsonLd({
  logoPath,
  sameAs,
}: {
  logoPath: string;
  sameAs: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl("/"),
    logo: siteUrl(logoPath),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** Title, description, canonical URL and Open Graph for a static page. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: path },
    openGraph: openGraph({ title, description, url: path }),
  };
}
