import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/content/components/post-view";
import { fetchPost } from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";
import { openGraph } from "@/lib/site";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const post = await fetchPost((await params).slug);
  if (!post) return { title: "Post not found | The Bookkeepers Marketplace" };
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const path = `/blog/${post.slug}`;
  const cover = post.coverUrl?.startsWith("https://")
    ? post.coverUrl
    : undefined;
  return {
    title: `${title} | The Bookkeepers Marketplace`,
    description,
    alternates: { canonical: path },
    openGraph: openGraph({
      type: "article",
      title,
      description,
      url: path,
      publishedTime: post.publishedAt,
      ...(cover ? { images: [{ url: cover, alt: post.title }] } : {}),
    }),
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const post = await fetchPost((await params).slug);
  if (!post) notFound();
  return (
    <SiteShell active="Blog">
      <PostView post={post} />
    </SiteShell>
  );
}
