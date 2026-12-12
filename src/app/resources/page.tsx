import type { Metadata } from "next";
import { PostList } from "@/features/content/components/post-list";
import { fetchPosts } from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";

export const metadata: Metadata = {
  title: "Resources | The Bookkeepers Marketplace",
  description:
    "Free checklists, templates and guides for business owners and bookkeepers.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const posts = await fetchPosts({
    type: "resource",
    page: Math.max(1, Number(page) || 1),
  });
  return (
    <SiteShell active="Blog">
      <section className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6">
        <h1 className="text-[38px] font-semibold text-[#102a2b] sm:text-[52px]">
          Resources
        </h1>
        <p className="mt-2 mb-10 max-w-[640px] text-[18px] text-[#4d5a6d]">
          Checklists, templates and guides you can use right away.
        </p>
        <PostList
          page={posts}
          basePath="/resources"
          emptyText="No resources yet. Check back soon."
        />
      </section>
    </SiteShell>
  );
}
