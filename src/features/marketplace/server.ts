import { cache } from "react";
import { getApiUrl } from "@/lib/api-url";
import type {
  BookkeeperPage,
  CatalogCourse,
  Plan,
  PublicBookkeeper,
  PublicTrack,
  ReviewsResponse,
} from "./types";

/**
 * Server-side reads of the public API (Server Components only: it reads
 * INTERNAL_API_KEY, which must never reach the browser).
 *
 * - `revalidate` keeps pages fast and SEO-friendly while staying fresh.
 * - The internal key lets all server-rendered requests (one IP) bypass the
 *   per-client rate limit; it is ignored by the API when not configured.
 */
export class PublicApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "PublicApiError";
  }
}

export type Envelope<T, M = BookkeeperPage["meta"]> = { data: T; meta?: M };

export async function publicGet<T, M = BookkeeperPage["meta"]>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidate = 60,
): Promise<Envelope<T, M>> {
  const url = new URL(`${getApiUrl()}${path}`);
  for (const [key, value] of Object.entries(params))
    if (value !== undefined && value !== "")
      url.searchParams.set(key, String(value));
  const headers: Record<string, string> = {};
  if (process.env.INTERNAL_API_KEY)
    headers["x-internal-key"] = process.env.INTERNAL_API_KEY;
  let response: Response;
  try {
    response = await fetch(url, {
      headers,
      redirect: "error",
      next: { revalidate },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new PublicApiError("Unable to reach the server", 0);
  }
  if (!response.ok)
    throw new PublicApiError(
      `Request failed (${response.status})`,
      response.status,
    );
  return (await response.json()) as Envelope<T, M>;
}

export const MARKETPLACE_PAGE_SIZE = 10;

export async function fetchBookkeepers(
  params: Record<string, string | number | undefined>,
): Promise<BookkeeperPage> {
  const { data, meta } = await publicGet<PublicBookkeeper[]>("/bookkeeper", {
    limit: MARKETPLACE_PAGE_SIZE,
    ...params,
  });
  return {
    data: data ?? [],
    meta: meta ?? {
      page: 1,
      limit: MARKETPLACE_PAGE_SIZE,
      total: data?.length ?? 0,
    },
  };
}

/** Returns `null` when the profile doesn't exist or isn't approved (404). */
export async function fetchBookkeeper(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  try {
    return (await publicGet<PublicBookkeeper>(`/bookkeeper/${id}`)).data;
  } catch (error) {
    if (error instanceof PublicApiError && [400, 404].includes(error.status))
      return null;
    throw error;
  }
}

const EMPTY_REVIEWS: ReviewsResponse = {
  data: [],
  summary: { averageRating: 0, totalReviews: 0 },
};

/**
 * Reviews are optional page content: a failure shows none rather than a 500.
 * The API returns `{ data: Review[], meta: { averageRating, totalReviews } }`.
 */
export async function fetchReviews(userId: string): Promise<ReviewsResponse> {
  if (!/^[a-f0-9]{24}$/i.test(userId)) return EMPTY_REVIEWS;
  try {
    const body = await publicGet<
      ReviewsResponse["data"],
      ReviewsResponse["summary"]
    >(`/reviews/user/${userId}`);
    return {
      data: body.data ?? [],
      summary: {
        averageRating: Number(body.meta?.averageRating ?? 0),
        totalReviews: Number(body.meta?.totalReviews ?? 0),
      },
    };
  } catch {
    return EMPTY_REVIEWS;
  }
}

export async function fetchCatalog(): Promise<CatalogCourse[]> {
  try {
    return (
      (await publicGet<CatalogCourse[]>("/course/catalog/public", {}, 300))
        .data ?? []
    );
  } catch {
    return [];
  }
}

/** Published specialization tracks (GET /track/public). Fails soft to `[]`. */
export async function fetchTracks(): Promise<PublicTrack[]> {
  try {
    const data = (await publicGet<PublicTrack[]>("/track/public", {}, 300))
      .data;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function fetchPlans(): Promise<Plan[]> {
  try {
    return (
      (await publicGet<Plan[]>("/subscribe", { limit: 20 }, 300)).data ?? []
    );
  } catch {
    return [];
  }
}

export type ContentSection = {
  key: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  items?: {
    title?: string;
    description?: string;
    imageUrl?: string;
    linkUrl?: string;
  }[];
};

export type PageContent = {
  slug: string;
  published?: boolean;
  sections: ContentSection[];
};

/** CMS pages the website reads; see docs/cms-content-keys.md for their sections. */
export type ContentSlug =
  | "home"
  | "about"
  | "training"
  | "apply"
  | "contact"
  | "services"
  | "faq"
  | "privacy"
  | "terms";

/**
 * CMS page content (`GET /content/:slug`). Returns `null` while the page is
 * unpublished (404) or on any failure, so callers fall back to static copy.
 * Memoised per request: the footer, page body and metadata share one read.
 */
export const fetchPageContent = cache(async function fetchPageContent(
  slug: ContentSlug,
): Promise<PageContent | null> {
  try {
    return (
      (await publicGet<PageContent>(`/content/${slug}`, {}, 60)).data ?? null
    );
  } catch {
    return null;
  }
});
