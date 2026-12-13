import Image from "next/image";
import Link from "next/link";
import { isAllowedImageUrl } from "@/lib/remote-image";
import type { PostPage } from "../server";

const dateFormat = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

/** Only https images are ever rendered. */
const safeImage = (url?: string) =>
  url && /^https:\/\//i.test(url) ? url : undefined;

export function PostList({
  page,
  basePath,
  emptyText,
}: {
  page: PostPage;
  basePath: "/blog" | "/resources";
  emptyText: string;
}) {
  const { data, meta } = page;
  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}?page=${n}`);

  if (data.length === 0)
    return (
      <p className="rounded-xl bg-white p-8 text-center text-[16px] text-[#4d5a6d]">
        {emptyText}
      </p>
    );

  return (
    <>
      <ul
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Posts"
      >
        {data.map((post) => {
          const image = safeImage(post.coverUrl);
          return (
            <li
              key={post._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#e3eae7] bg-white shadow-sm"
            >
              {image && isAllowedImageUrl(image) ? (
                <Image
                  src={image}
                  alt=""
                  width={800}
                  height={352}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="h-44 w-full object-cover"
                />
              ) : image ? (
                // Hosts next/image isn't configured for (see next.config.ts) stay a plain img.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-44 w-full object-cover"
                />
              ) : null}
              <div className="flex flex-1 flex-col gap-3 p-5">
                <p className="text-[12px] tracking-wide text-[#4d5a6d] uppercase">
                  {post.category ??
                    (post.type === "resource" ? "Resource" : "Article")}
                  {post.publishedAt ? ` · ${dateFormat(post.publishedAt)}` : ""}
                </p>
                <h2 className="text-[20px] leading-tight font-semibold text-[#102a2b]">
                  <Link href={`/blog/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt ? (
                  <p className="text-[15px] leading-relaxed text-[#4d5a6d]">
                    {post.excerpt}
                  </p>
                ) : null}
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-auto text-[14px] font-medium text-[#063231] underline underline-offset-4"
                >
                  {post.type === "resource" ? "View resource" : "Read more"}
                  <span className="sr-only">: {post.title}</span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      {pages > 1 ? (
        <nav
          aria-label="Pagination"
          className="mt-8 flex items-center justify-center gap-4 text-[15px]"
        >
          {meta.page > 1 ? (
            <Link href={href(meta.page - 1)} rel="prev" className="underline">
              Previous
            </Link>
          ) : null}
          <span>
            Page {meta.page} of {pages}
          </span>
          {meta.page < pages ? (
            <Link href={href(meta.page + 1)} rel="next" className="underline">
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
