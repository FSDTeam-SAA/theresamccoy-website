import type { ContentSection } from "@/features/marketplace/server";
import { isAllowedImageUrl } from "@/lib/remote-image";

/**
 * Pure mappers from CMS sections (`GET /content/:slug`) to page content.
 * Each one reads sections by key and leaves a field undefined when it is
 * missing or blank, so the page shows its built-in copy instead. Contact
 * details have no built-in fallback: an absent line is hidden, never faked.
 * The keys are documented in docs/cms-content-keys.md.
 */

const text = (value?: string) => value?.trim() || undefined;

export const findSection = (
  sections: ContentSection[] | undefined,
  key: string,
) => sections?.find((section) => section.key === key);

/** `https://` URL without credentials, normalised; `undefined` otherwise. */
export function safeHttpsUrl(raw?: string): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !url.hostname) return undefined;
    if (url.username || url.password) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------- hero

export type CmsHero = {
  title?: string;
  description?: string;
  imageUrl?: string;
};

/**
 * `hero` section: title, description (inline Markdown) and an optional image.
 * The image is ignored unless `next/image` is allowed to load its host.
 */
export function heroFromSections(sections?: ContentSection[]): CmsHero {
  const hero = findSection(sections, "hero");
  const imageUrl = text(hero?.imageUrl);
  return {
    title: text(hero?.title),
    description: text(hero?.description),
    imageUrl: isAllowedImageUrl(imageUrl) ? imageUrl : undefined,
  };
}

// ------------------------------------------------------ contact + social

export type ContactDetails = {
  email?: string;
  phone?: string;
  /** `tel:` href built from `phone`. */
  phoneHref?: string;
  /** One entry per line. */
  address?: string[];
};

export const SOCIAL_PLATFORMS = [
  "Facebook",
  "X",
  "Instagram",
  "LinkedIn",
  "YouTube",
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type SocialLink = { platform: SocialPlatform; url: string };
export type SiteContact = { details: ContactDetails; socials: SocialLink[] };

const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]+$/;

/** `tel:` href: digits only, keeping a leading `+`. `undefined` without digits. */
export function telHref(phone?: string): string | undefined {
  const value = phone?.trim() ?? "";
  const digits = value.replace(/\D/g, "");
  if (!digits) return undefined;
  return `tel:${value.startsWith("+") ? "+" : ""}${digits}`;
}

const platformOf = (title?: string): SocialPlatform | undefined => {
  const name = title?.trim().toLowerCase();
  if (name === "twitter") return "X";
  return SOCIAL_PLATFORMS.find((platform) => platform.toLowerCase() === name);
};

/**
 * Site-wide contact details and social profiles from the `contact` page:
 * - `details` items: title `Email` | `Phone` | `Address`, description = value.
 * - `social` items: title = platform, `linkUrl` = profile URL (https only).
 */
export function contactFromSections(sections?: ContentSection[]): SiteContact {
  const details: ContactDetails = {};
  for (const item of findSection(sections, "details")?.items ?? []) {
    const value = text(item.description);
    if (!value) continue;
    switch (item.title?.trim().toLowerCase()) {
      case "email":
        if (!details.email && EMAIL.test(value)) details.email = value;
        break;
      case "phone": {
        const href = telHref(value);
        if (!details.phone && href) {
          details.phone = value;
          details.phoneHref = href;
        }
        break;
      }
      case "address":
        if (!details.address)
          details.address = value
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
        break;
    }
  }

  const urls = new Map<SocialPlatform, string>();
  for (const item of findSection(sections, "social")?.items ?? []) {
    const platform = platformOf(item.title);
    const url = safeHttpsUrl(item.linkUrl);
    if (platform && url && !urls.has(platform)) urls.set(platform, url);
  }
  return {
    details,
    socials: SOCIAL_PLATFORMS.flatMap((platform) => {
      const url = urls.get(platform);
      return url ? [{ platform, url }] : [];
    }),
  };
}

// --------------------------------------------------------------- about

export type CmsBlock = { title?: string; body?: string };
export type CmsListItem = { title: string; description: string };

const block = (
  sections: ContentSection[] | undefined,
  key: string,
): CmsBlock => {
  const section = findSection(sections, key);
  return { title: text(section?.title), body: text(section?.description) };
};

/** Complete items (title and description) of a section; `undefined` when none. */
export function listItems(
  sections: ContentSection[] | undefined,
  key: string,
): CmsListItem[] | undefined {
  const items = (findSection(sections, key)?.items ?? []).flatMap((item) => {
    const title = text(item.title);
    const description = text(item.description);
    return title && description ? [{ title, description }] : [];
  });
  return items.length ? items : undefined;
}

export type AboutContent = {
  hero: CmsHero;
  story: CmsBlock;
  stats?: CmsListItem[];
  mission: CmsBlock;
  vision: CmsBlock;
  values: { title?: string; items?: CmsListItem[] };
};

/** About page: `hero`, `story`, `stats`, `mission`, `vision`, `values`. */
export function aboutFromSections(sections?: ContentSection[]): AboutContent {
  return {
    hero: heroFromSections(sections),
    story: block(sections, "story"),
    stats: listItems(sections, "stats")?.slice(0, 4),
    mission: block(sections, "mission"),
    vision: block(sections, "vision"),
    values: {
      title: text(findSection(sections, "values")?.title),
      items: listItems(sections, "values"),
    },
  };
}

// --------------------------------------------------------------- legal

export type LegalContent = { title?: string; body: string };

/** `body` section of the `privacy` / `terms` pages; `null` until it has text. */
export function legalFromSections(
  sections?: ContentSection[],
): LegalContent | null {
  const body = findSection(sections, "body");
  const markdown = text(body?.description);
  return markdown ? { title: text(body?.title), body: markdown } : null;
}
