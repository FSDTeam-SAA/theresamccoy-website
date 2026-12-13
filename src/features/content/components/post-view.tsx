import Image from "next/image";
import Link from "next/link";
import { ShareLinks } from "@/components/share-links";
import { JsonLd } from "@/lib/json-ld";
import { Markdown } from "@/lib/markdown";
import { isAllowedImageUrl } from "@/lib/remote-image";
import { SITE_NAME, siteUrl } from "@/lib/site";
import type { Post } from "../server";

const dateFormat = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
const https = (url?: string) =>
  url && /^https:\/\//i.test(url) ? url : undefined;

export function PostView({ post }: { post: Post }) {
  const cover = https(post.coverUrl);
  const download = https(post.resourceUrl);
  const url = siteUrl(`/blog/${post.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    image: cover,
    url,
    mainEntityOfPage: url,
    publisher: { "@type": "Organization", name: SITE_NAME },
  };

  return (
    <article className="mx-auto w-full max-w-[760px] px-4 py-12 sm:px-6">
      <JsonLd data={jsonLd} />
      <Link
        href={post.type === "resource" ? "/resources" : "/blog"}
        className="text-[14px] underline"
      >
        ← Back to {post.type === "resource" ? "resources" : "the blog"}
      </Link>
      <header className="mt-6 flex flex-col gap-3">
        <p className="text-[12px] tracking-wide text-[#4d5a6d] uppercase">
          {post.category ?? (post.type === "resource" ? "Resource" : "Article")}
          {post.publishedAt ? ` · ${dateFormat(post.publishedAt)}` : ""}
        </p>
        <h1 className="text-[34px] leading-tight font-semibold text-[#102a2b] sm:text-[44px]">
          {post.title}
        </h1>
        {post.excerpt ? (
          <p className="text-[18px] text-[#4d5a6d]">{post.excerpt}</p>
        ) : null}
      </header>
      {cover && isAllowedImageUrl(cover) ? (
        <Image
          src={cover}
          alt=""
          width={1520}
          height={840}
          sizes="(max-width: 800px) 100vw, 760px"
          className="mt-8 h-auto max-h-[420px] w-full rounded-2xl object-cover"
        />
      ) : cover ? (
        // Hosts next/image isn't configured for (see next.config.ts) stay a plain img.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          referrerPolicy="no-referrer"
          className="mt-8 max-h-[420px] w-full rounded-2xl object-cover"
        />
      ) : null}
      {post.type === "resource" && download ? (
        <p className="mt-8">
          <a
            href={download}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-lg bg-[#063231] px-6 py-3 text-[16px] font-medium text-white"
          >
            Download the resource
          </a>
        </p>
      ) : null}
      <Markdown
        source={post.body}
        className="mt-8 flex flex-col gap-4 text-[17px] leading-relaxed text-[#1f2d2e] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#063231] [&_blockquote]:pl-4 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-[#eef3f2] [&_code]:px-1 [&_h2]:mt-4 [&_h2]:text-[26px] [&_h2]:font-semibold [&_h3]:text-[21px] [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-[#eef3f2] [&_pre]:p-4 [&_ul]:list-disc [&_ul]:pl-6"
      />
      {post.tags?.length ? (
        <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <li
              key={t}
              className="rounded-full bg-[#eef3f2] px-3 py-1 text-[13px] text-[#245858]"
            >
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      <ShareLinks url={url} title={post.title} className="mt-10" />
    </article>
  );
}
