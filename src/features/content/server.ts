import { getApiUrl } from "@/lib/api-url";
import { publicGet, PublicApiError } from "@/features/marketplace/server";

/** Server-side reads for blog posts, newsletter links and certificate verification. */

export type PostSummary = {
  _id: string;
  title: string;
  slug: string;
  type: "article" | "resource";
  excerpt?: string;
  coverUrl?: string;
  resourceUrl?: string;
  category?: string;
  tags?: string[];
  publishedAt?: string;
};
export type Post = PostSummary & {
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
};
export type PostPage = {
  data: PostSummary[];
  meta: { page: number; limit: number; total: number };
};

export const POSTS_PAGE_SIZE = 9;

export async function fetchPosts(params: {
  type?: string;
  category?: string;
  page?: number;
}): Promise<PostPage> {
  try {
    const { data, meta } = await publicGet<PostSummary[], PostPage["meta"]>(
      "/blog",
      {
        limit: POSTS_PAGE_SIZE,
        page: params.page,
        type: params.type,
        category: params.category,
      },
      60,
    );
    return {
      data: data ?? [],
      meta: meta ?? {
        page: 1,
        limit: POSTS_PAGE_SIZE,
        total: data?.length ?? 0,
      },
    };
  } catch {
    return { data: [], meta: { page: 1, limit: POSTS_PAGE_SIZE, total: 0 } };
  }
}

const SLUG = /^[a-z0-9-]{1,100}$/;

/** `null` when the post doesn't exist or isn't published. */
export async function fetchPost(slug: string): Promise<Post | null> {
  if (!SLUG.test(slug)) return null;
  try {
    return (await publicGet<Post>(`/blog/${slug}`, {}, 60)).data ?? null;
  } catch (error) {
    if (error instanceof PublicApiError && [400, 404].includes(error.status))
      return null;
    throw error;
  }
}

export type CertificateStatus = "valid" | "expiring" | "expired";

export type CertificateCheck =
  | { valid: false }
  | {
      /** `true` means the certificate is genuine, even when expired. */
      valid: true;
      status?: CertificateStatus;
      expiresAt?: string | null;
      kind?: "track";
      certificateID: string;
      title: string;
      holderName: string;
      courseName: string | null;
      instructor: string | null;
      issueDate: string;
    };

const CERT_ID = /^[A-Z0-9-]{6,40}$/;
export const normalizeCertificateId = (raw: string) =>
  decodeURIComponent(raw).trim().toUpperCase();

/** Looks a certificate up. Never cached: a revoked certificate must stop verifying immediately. */
export async function verifyCertificate(
  rawId: string,
): Promise<CertificateCheck | "unavailable"> {
  let id: string;
  try {
    id = normalizeCertificateId(rawId);
  } catch {
    return { valid: false };
  }
  if (!CERT_ID.test(id)) return { valid: false };
  try {
    return (
      (await publicGet<CertificateCheck>(`/certificate/verify/${id}`, {}, 0))
        .data ?? { valid: false }
    );
  } catch {
    return "unavailable";
  }
}

/** Calls a one-time newsletter link endpoint (`confirm` or `unsubscribe`). */
export async function consumeNewsletterToken(
  action: "confirm" | "unsubscribe",
  token: string | undefined,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!token || !/^[a-f0-9]{16,128}$/i.test(token))
    return {
      ok: false,
      message: "This link is incomplete. Please use the link from your email.",
    };
  try {
    const response = await fetch(
      `${getApiUrl()}/newsletter/${action}?token=${token}`,
      {
        headers: process.env.INTERNAL_API_KEY
          ? { "x-internal-key": process.env.INTERNAL_API_KEY }
          : {},
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (response.ok) return { ok: true };
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
    };
    return {
      ok: false,
      message: body.message || "This link is invalid or has expired.",
    };
  } catch {
    return {
      ok: false,
      message: "We couldn't reach the server. Please try again in a moment.",
    };
  }
}
