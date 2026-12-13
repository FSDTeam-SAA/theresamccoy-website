"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Share-intent URLs for an absolute page URL. */
export function shareTargets(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
  ];
}

const pill =
  "inline-flex items-center gap-2 rounded-full border border-[#c9d6d4] bg-white px-4 py-2 text-[14px] font-medium text-[#063231] hover:bg-[#eef3f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#063231]";

/** Copy-link button and LinkedIn / X / Facebook share links (plain links: no third-party scripts). */
export function ShareLinks({
  url,
  title,
  className = "",
}: {
  /** Absolute URL of the page being shared. */
  url: string;
  title: string;
  className?: string;
}) {
  const [status, setStatus] = useState<"" | "copied" | "failed">("");

  const copy = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <ul aria-label="Share this page" className="flex flex-wrap gap-2">
        <li>
          <button type="button" onClick={copy} className={pill}>
            {status === "copied" ? (
              <Check aria-hidden="true" size={16} />
            ) : (
              <Copy aria-hidden="true" size={16} />
            )}
            Copy link
          </button>
        </li>
        {shareTargets(url, title).map(({ name, href }) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on ${name} (opens in new tab)`}
              className={pill}
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-5 text-[13px] text-[#4d5a6d]">
        {status === "copied"
          ? "Link copied to clipboard."
          : status === "failed"
            ? "Couldn't copy the link. Copy it from your browser's address bar."
            : ""}
      </p>
    </div>
  );
}
