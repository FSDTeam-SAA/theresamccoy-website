import type { MetadataRoute } from "next";
import { fetchPosts } from "@/features/content/server";

const base = (
  process.env.NEXT_PUBLIC_WEBSITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

/** Static pages plus every published post. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/about",
    "/marketplace",
    "/training",
    "/services",
    "/blog",
    "/resources",
    "/apply",
    "/contact",
    "/verify",
  ];
  const [articles, resources] = await Promise.all([
    fetchPosts({ type: "article" }),
    fetchPosts({ type: "resource" }),
  ]);
  return [
    ...staticPaths.map((path) => ({ url: `${base}${path}` })),
    ...[...articles.data, ...resources.data].map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
    })),
  ];
}
