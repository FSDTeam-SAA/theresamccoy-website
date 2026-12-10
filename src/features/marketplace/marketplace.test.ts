/** @jest-environment node */
import {
  hasActiveFilters,
  parseFilters,
  toApiParams,
  toSearchParams,
} from "./lib/filters";
import { expertise, isAvailable, softwareUsed, summary } from "./lib/view";
import { faqFromSections } from "@/features/landing/lib/faq";
import {
  fetchBookkeeper,
  fetchBookkeepers,
  fetchReviews,
  fetchPageContent,
} from "./server";
import type { PublicBookkeeper } from "./types";

const ID = "64b7f0f0f0f0f0f0f0f0f0f0";

describe("filters", () => {
  it("parses untrusted params into bounded known values", () => {
    expect(
      parseFilters({
        q: "  payroll  ",
        sort: "drop table",
        page: "-3",
        minExperience: "99",
        industry: ["Healthcare", "x"],
      }),
    ).toEqual({
      q: "payroll",
      industry: "Healthcare",
      software: "",
      certification: "",
      minExperience: "",
      sort: "newest",
      page: 1,
    });
    expect(
      parseFilters({ page: "2", minExperience: "5", sort: "rate_asc" }),
    ).toMatchObject({
      page: 2,
      minExperience: "5",
      sort: "rate_asc",
    });
    expect(parseFilters({ q: "x".repeat(500) }).q).toHaveLength(100);
  });

  it("maps filters to the API query using whitelisted sorts", () => {
    expect(
      toApiParams(
        parseFilters({
          q: "a",
          software: "xero",
          sort: "rate_desc",
          page: "3",
        }),
      ),
    ).toEqual({
      searchTerm: "a",
      industry: undefined,
      software: "xero",
      certification: undefined,
      minExperience: undefined,
      sortBy: "hourlyRate",
      sortOrder: "desc",
      page: 3,
    });
  });

  it("omits defaults from the page URL and round-trips the rest", () => {
    expect(toSearchParams(parseFilters({})).toString()).toBe("");
    const params = toSearchParams(parseFilters({ q: "xero", page: "2" }));
    expect(params.toString()).toBe("q=xero&page=2");
    expect(hasActiveFilters(parseFilters({ page: "2" }))).toBe(false);
    expect(hasActiveFilters(parseFilters({ software: "xero" }))).toBe(true);
  });
});

describe("view mapping", () => {
  const b = {
    _id: ID,
    userId: ID,
    xero: "Advanced",
    quiceBooksOnline: "None",
    gusto: "n/a",
    specializations: ["Payroll"],
    skills: ["payroll", "Month-end"],
    bookkeepingselect: ["Xero"],
    profileTagline: "x".repeat(200),
    availability: "Available now",
  } as PublicBookkeeper;

  it("lists only software actually used and de-duplicates chips", () => {
    expect(softwareUsed(b)).toEqual(["Xero"]);
    expect(expertise(b)).toEqual(["Xero", "Payroll", "Month-end"]);
  });

  it("truncates summaries and detects availability", () => {
    expect(summary(b, 50)).toHaveLength(50);
    expect(isAvailable(b)).toBe(true);
    expect(isAvailable({ availability: "Currently unavailable" })).toBe(false);
    expect(isAvailable({})).toBe(false);
  });
});

describe("FAQ from CMS", () => {
  it("uses only complete items from the faq section", () => {
    expect(
      faqFromSections([
        { key: "hero" },
        {
          key: "faq",
          items: [
            { title: " Q1 ", description: " A1 " },
            { title: "No answer" },
            { description: "No question" },
          ],
        },
      ]),
    ).toEqual([{ question: "Q1", answer: "A1" }]);
    expect(faqFromSections([{ key: "faq", items: [] }])).toBeNull();
    expect(faqFromSections(undefined)).toBeNull();
  });
});

describe("server fetchers", () => {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status });
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:5001/api/v1";
    delete process.env.INTERNAL_API_KEY;
    global.fetch = jest.fn();
  });

  it("builds the query, skips empty values and returns paging meta", async () => {
    jest
      .mocked(fetch)
      .mockResolvedValue(
        json({ data: [{ _id: ID }], meta: { page: 2, limit: 10, total: 11 } }),
      );
    const result = await fetchBookkeepers({
      searchTerm: "a b",
      software: "",
      page: 2,
    });
    const url = String(jest.mocked(fetch).mock.calls[0][0]);
    expect(url).toContain("searchTerm=a+b");
    expect(url).toContain("limit=10");
    expect(url).not.toContain("software");
    expect(result.meta).toEqual({ page: 2, limit: 10, total: 11 });
  });

  it("sends the internal key only when configured", async () => {
    process.env.INTERNAL_API_KEY = "secret";
    jest.mocked(fetch).mockResolvedValue(json({ data: [] }));
    await fetchBookkeepers({});
    expect(jest.mocked(fetch).mock.calls[0][1]).toMatchObject({
      headers: { "x-internal-key": "secret" },
    });
  });

  it("treats malformed ids and 404 as not found without calling for bad ids", async () => {
    expect(await fetchBookkeeper("../etc/passwd")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    jest.mocked(fetch).mockResolvedValue(json({ message: "nope" }, 404));
    expect(await fetchBookkeeper(ID)).toBeNull();
  });

  it("propagates real failures so the page can show an error state", async () => {
    jest.mocked(fetch).mockResolvedValue(json({}, 500));
    await expect(fetchBookkeeper(ID)).rejects.toThrow();
    await expect(fetchBookkeepers({})).rejects.toThrow();
  });

  it("reads the rating summary from meta and degrades to no reviews on failure", async () => {
    jest
      .mocked(fetch)
      .mockResolvedValue(
        json({
          data: [{ _id: "r1", rating: 5, comment: "Great" }],
          meta: { averageRating: 4.5, totalReviews: 2 },
        }),
      );
    expect(await fetchReviews(ID)).toMatchObject({
      data: [{ _id: "r1" }],
      summary: { averageRating: 4.5, totalReviews: 2 },
    });
    jest.mocked(fetch).mockResolvedValue(json({}, 500));
    expect(await fetchReviews(ID)).toEqual({
      data: [],
      summary: { averageRating: 0, totalReviews: 0 },
    });
  });

  it("returns null CMS content while a page is unpublished", async () => {
    jest.mocked(fetch).mockResolvedValue(json({ message: "Not found" }, 404));
    expect(await fetchPageContent("home")).toBeNull();
  });
});
