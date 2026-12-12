import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/content/components/post-view";
import { fetchPost } from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const post = await fetchPost((await params).slug);
  if (!post) return { title: "Post not found | The Bookkeepers Marketplace" };
  return {
    title: `${post.seoTitle || post.title} | The Bookkeepers Marketplace`,
    description: post.seoDescription || post.excerpt,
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
