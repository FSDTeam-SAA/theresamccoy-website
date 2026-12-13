import type { MetadataRoute } from "next";
import { fetchPosts, type PostSummary } from "@/features/content/server";
import { fetchBookkeepers } from "@/features/marketplace/server";
import { siteUrl } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/about",
  "/marketplace",
  "/training",
  "/services",
  "/blog",
  "/resources",
  "/apply",
  "/contact",
  "/faq",
  "/verify",
  "/privacy",
  "/terms",
];

const PROFILE_PAGE_SIZE = 100;
/** At most 1,000 profiles (10 pages of 100). */
const MAX_PROFILE_PAGES = 10;

/** Approved marketplace profile ids; stops at the first failed page. */
async function profileIds(): Promise<string[]> {
  const ids: string[] = [];
  for (let page = 1; page <= MAX_PROFILE_PAGES; page++) {
    try {
      const { data, meta } = await fetchBookkeepers({
        page,
        limit: PROFILE_PAGE_SIZE,
      });
      ids.push(...data.map((bookkeeper) => bookkeeper._id));
      if (!data.length || page * PROFILE_PAGE_SIZE >= meta.total) break;
    } catch {
      break;
    }
  }
  return [...new Set(ids)].filter((id) => /^[a-f0-9]{24}$/i.test(id));
}

/** At most 50 pages of published posts per type. */
const MAX_POST_PAGES = 50;

async function allPosts(type: "article" | "resource") {
  const posts: PostSummary[] = [];
  for (let page = 1; page <= MAX_POST_PAGES; page++) {
    const { data, meta } = await fetchPosts({ type, page });
    posts.push(...data);
    if (!data.length || page * meta.limit >= meta.total) break;
  }
  return posts;
}

/** Static pages, every published post and approved bookkeeper profiles. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, resources, profiles] = await Promise.all([
    allPosts("article"),
    allPosts("resource"),
    profileIds(),
  ]);
  return [
    ...STATIC_PATHS.map((path) => ({ url: siteUrl(path) })),
    ...[...articles, ...resources].map((post) => ({
      url: siteUrl(`/blog/${post.slug}`),
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
    })),
    ...profiles.map((id) => ({ url: siteUrl(`/marketplace/${id}`) })),
  ];
}
