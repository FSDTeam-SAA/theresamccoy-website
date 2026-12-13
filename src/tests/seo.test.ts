/** @jest-environment node */
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { fetchPosts } from "@/features/content/server";
import { faqJsonLd, resolveFaq, DEFAULT_FAQ } from "@/features/landing/lib/faq";
import { professionalJsonLd } from "@/features/marketplace/lib/seo";
import { fetchBookkeepers } from "@/features/marketplace/server";
import type { PublicBookkeeper } from "@/features/marketplace/types";
import { serializeJsonLd } from "@/lib/json-ld";
import { isAllowedImageUrl } from "@/lib/remote-image";
import { organizationJsonLd, pageMetadata, siteUrl } from "@/lib/site";

jest.mock("@/features/content/server", () => ({ fetchPosts: jest.fn() }));
jest.mock("@/features/marketplace/server", () => ({
  fetchBookkeepers: jest.fn(),
}));
const posts = jest.mocked(fetchPosts);
const bookkeepers = jest.mocked(fetchBookkeepers);

const ENV = { ...process.env };
beforeEach(() => {
  jest.resetAllMocks();
  process.env = { ...ENV, NEXT_PUBLIC_WEBSITE_URL: "https://tbm.example/" };
});
afterAll(() => {
  process.env = ENV;
});

const ID = (n: number) => n.toString(16).padStart(24, "0");

describe("site URL and metadata", () => {
  it("strips the trailing slash and falls back to localhost when unset or invalid", () => {
    expect(siteUrl()).toBe("https://tbm.example");
    expect(siteUrl("/faq")).toBe("https://tbm.example/faq");
    delete process.env.NEXT_PUBLIC_WEBSITE_URL;
    expect(siteUrl("/x")).toBe("http://localhost:3000/x");
    process.env.NEXT_PUBLIC_WEBSITE_URL = "javascript:alert(1)";
    expect(siteUrl()).toBe("http://localhost:3000");
  });

  it("builds page titles in the site style with Open Graph defaults", () => {
    const metadata = pageMetadata({
      title: "About",
      description: "D",
      path: "/about",
    });
    expect(metadata.title).toBe("About | The Bookkeepers Marketplace");
    expect(metadata.alternates).toEqual({ canonical: "/about" });
    expect(metadata.openGraph).toMatchObject({
      title: "About",
      description: "D",
      url: "/about",
      siteName: "The Bookkeepers Marketplace",
      type: "website",
      locale: "en_US",
      images: [expect.objectContaining({ url: "/opengraph-image" })],
    });
  });
});

describe("robots.txt", () => {
  it("allows the site, keeps crawlers out of auth and API routes, and links the sitemap", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://tbm.example/sitemap.xml");
    expect(result.rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: expect.arrayContaining([
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
        "/password-changed",
        "/api/",
        "/newsletter/",
      ]),
    });
  });
});

describe("sitemap", () => {
  it("lists static pages, every post page and approved profiles", async () => {
    posts.mockImplementation(async ({ type, page = 1 }) => ({
      data:
        type === "article"
          ? [{ _id: `a${page}`, slug: `post-${page}`, title: "t", type }]
          : [],
      meta: { page, limit: 9, total: type === "article" ? 10 : 0 },
    }));
    bookkeepers.mockImplementation(
      async (params) =>
        ({
          data:
            params.page === 1
              ? [{ _id: ID(1) }, { _id: ID(2) }, { _id: "../bad" }]
              : [{ _id: ID(3) }],
          meta: { page: Number(params.page), limit: 100, total: 101 },
        }) as never,
    );

    const urls = (await sitemap()).map((entry) => entry.url);
    for (const path of ["", "/faq", "/privacy", "/terms", "/contact"])
      expect(urls).toContain(`https://tbm.example${path}`);
    expect(urls).toContain("https://tbm.example/blog/post-1");
    expect(urls).toContain("https://tbm.example/blog/post-2");
    expect(urls).toContain(`https://tbm.example/marketplace/${ID(1)}`);
    expect(urls).toContain(`https://tbm.example/marketplace/${ID(3)}`);
    expect(urls.some((url) => url.includes("bad"))).toBe(false);
    expect(bookkeepers).toHaveBeenCalledTimes(2);
    expect(bookkeepers).toHaveBeenCalledWith({ page: 1, limit: 100 });
  });

  it("caps profile paging and still returns static pages when the API is down", async () => {
    posts.mockResolvedValue({
      data: [],
      meta: { page: 1, limit: 9, total: 0 },
    });
    bookkeepers.mockImplementation(
      async (params) =>
        ({
          data: [{ _id: ID(Number(params.page)) }],
          meta: { page: Number(params.page), limit: 100, total: 1_000_000 },
        }) as never,
    );
    const capped = await sitemap();
    expect(bookkeepers).toHaveBeenCalledTimes(10);
    expect(capped.filter((e) => e.url.includes("/marketplace/"))).toHaveLength(
      10,
    );

    bookkeepers.mockReset();
    bookkeepers.mockRejectedValue(new Error("down"));
    const fallback = await sitemap();
    expect(fallback.map((e) => e.url)).toContain("https://tbm.example/about");
    expect(
      fallback.some((e) => /\/marketplace\/[a-f0-9]{24}/.test(e.url)),
    ).toBe(false);
  });
});

describe("JSON-LD", () => {
  it("escapes characters that could close the script element", () => {
    const out = serializeJsonLd({
      name: "</script><script>alert(1)</script>",
      note: "a & b \u2028 c",
    });
    expect(out).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(out)).toEqual({
      name: "</script><script>alert(1)</script>",
      note: "a & b \u2028 c",
    });
  });

  it("describes the organisation with its social profiles", () => {
    expect(
      organizationJsonLd({
        logoPath: "/logo.png",
        sameAs: ["https://x.com/tbm"],
      }),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "The Bookkeepers Marketplace",
      url: "https://tbm.example/",
      logo: "https://tbm.example/logo.png",
      sameAs: ["https://x.com/tbm"],
    });
    expect(
      organizationJsonLd({ logoPath: "/logo.png", sameAs: [] }),
    ).not.toHaveProperty("sameAs");
  });

  it("describes a profile from public fields only, rating only with reviews", () => {
    const b = {
      _id: ID(1),
      userId: ID(2),
      firstName: "Ada",
      lastName: "Lovelace",
      city: "Austin",
      state: "TX",
      professionalTitle: "Senior Bookkeeper",
      professionalBio: "Ten years of month-end closes.",
      profilePicture: "http://insecure.example/p.png",
      hourlyRate: 55,
      email: "ada@private.example",
      phone: "555-0100",
    } as PublicBookkeeper;
    const url = "https://tbm.example/marketplace/x";
    const none = professionalJsonLd(
      b,
      { data: [], summary: { averageRating: 0, totalReviews: 0 } },
      url,
    );
    expect(none).toMatchObject({
      "@type": "ProfessionalService",
      name: "Ada Lovelace",
      url,
      address: { addressLocality: "Austin", addressRegion: "TX" },
      priceRange: "$55/hr",
    });
    expect(none).not.toHaveProperty("aggregateRating");
    expect(none.image).toBeUndefined();
    const text = JSON.stringify(none);
    expect(text).not.toContain("private.example");
    expect(text).not.toContain("555-0100");

    const rated = professionalJsonLd(
      b,
      { data: [], summary: { averageRating: 4.66, totalReviews: 3 } },
      url,
    );
    expect(rated.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.7,
      reviewCount: 3,
      bestRating: 5,
      worstRating: 1,
    });
  });
});

describe("FAQ", () => {
  const section = (question: string) => [
    { key: "faq", items: [{ title: question, description: "A" }] },
  ];

  it("prefers the faq page, then the home page, then the defaults", () => {
    expect(resolveFaq(section("From faq"), section("From home"))).toEqual([
      { question: "From faq", answer: "A" },
    ]);
    expect(resolveFaq(undefined, section("From home"))).toEqual([
      { question: "From home", answer: "A" },
    ]);
    expect(resolveFaq([{ key: "faq", items: [] }], undefined)).toBe(
      DEFAULT_FAQ,
    );
  });

  it("emits FAQPage structured data for the questions shown", () => {
    expect(faqJsonLd([{ question: "Q?", answer: "A." }])).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Q?",
          acceptedAnswer: { "@type": "Answer", text: "A." },
        },
      ],
    });
  });
});

describe("remote images", () => {
  it("allows only hosts configured for next/image", () => {
    process.env.NEXT_PUBLIC_MEDIA_URL = "https://cdn.tbm.example";
    expect(isAllowedImageUrl("https://cdn.tbm.example/a.jpg")).toBe(true);
    expect(isAllowedImageUrl("https://img.freepik.com/a.jpg")).toBe(true);
    expect(isAllowedImageUrl("https://cdn.tbm.example.evil.com/a.jpg")).toBe(
      false,
    );
    expect(isAllowedImageUrl("https://u:p@img.freepik.com/a.jpg")).toBe(false);
    expect(isAllowedImageUrl("not a url")).toBe(false);
    delete process.env.NEXT_PUBLIC_MEDIA_URL;
    expect(isAllowedImageUrl("https://cdn.tbm.example/a.jpg")).toBe(false);
  });
});
