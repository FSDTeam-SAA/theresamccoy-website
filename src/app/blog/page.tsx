import type { Metadata } from "next";
import { PostList } from "@/features/content/components/post-list";
import { fetchPosts } from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";

export const metadata: Metadata = {
  title: "Blog | The Bookkeepers Marketplace",
  description:
    "Bookkeeping guidance, hiring advice and news from The Bookkeepers Marketplace.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const posts = await fetchPosts({
    type: "article",
    page: Math.max(1, Number(page) || 1),
  });
  return (
    <SiteShell active="Blog">
      <section className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6">
        <h1 className="text-[38px] font-semibold text-[#102a2b] sm:text-[52px]">
          Blog
        </h1>
        <p className="mt-2 mb-10 max-w-[640px] text-[18px] text-[#4d5a6d]">
          Practical bookkeeping advice for business owners and the professionals
          who serve them.
        </p>
        <PostList
          page={posts}
          basePath="/blog"
          emptyText="No articles yet. Check back soon."
        />
      </section>
    </SiteShell>
  );
}
