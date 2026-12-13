# CMS content keys

The public website reads page content from the admin CMS with
`GET {API}/content/:slug` (`fetchPageContent` in
`src/features/marketplace/server.ts`, cached 60 s and memoised per request).
Each page is a list of sections `{ key, title, description?, imageUrl?, items[] }`,
and each item is `{ title, description?, imageUrl?, linkUrl? }`.

General rules:

- A page that is unpublished, missing or unreachable is treated as empty, so the
  site always renders.
- A blank or missing field falls back to the built-in (Figma) copy listed below.
  Contact details are the exception: they have **no** fallback and are hidden
  when absent, so placeholder data is never shown.
- The API requires a `title` on every section and item. Where the table says a
  section title is "ignored", any label works (for example "Contact details").
- "Markdown" fields are rendered with the safe renderer in `src/lib/markdown.tsx`
  (headings, lists, quotes, code, bold, italic, https/mailto links; no raw HTML).
  "Inline Markdown" fields are short texts where only bold, italic, code and
  links apply.
- `imageUrl` overrides are used only when `next/image` may load the host
  (`images.remotePatterns` in `next.config.ts`: the `NEXT_PUBLIC_MEDIA_URL` host,
  `res.cloudinary.com`, `img.freepik.com`, `api.dicebear.com`). Other URLs are
  ignored and the built-in image is shown.
- Pure mappers live in `src/features/site-pages/lib/cms.ts` and
  `src/features/landing/lib/faq.ts` and are unit-tested.

## `home`

| Section key | Fields used                                                       | Where it appears                     | Fallback                                                                    |
| ----------- | ----------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| `hero`      | `title`, `description` (inline Markdown), `imageUrl` (hero photo) | Home page hero                       | "The Bookkeeper Your Business Has Been Waiting For" + Figma intro and photo |
| `faq`       | items: `title` = question, `description` = answer (plain text)    | FAQ accordion (second source, below) | Used only when the `faq` page has no FAQ items                              |

## `about`

| Section key | Fields used                                                                              | Where it appears                       | Fallback                                          |
| ----------- | ---------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------- |
| `hero`      | `title`, `description` (inline Markdown), `imageUrl` (hero photo)                        | About hero                             | "The platform's financial trust was built…" copy  |
| `story`     | `title` = heading, `description` = body (Markdown)                                       | "Built to Create a Better Path…" block | Figma heading and four paragraphs                 |
| `stats`     | items: `title` = figure (e.g. "2019"), `description` = label (e.g. "Was Founded"); max 4 | Stats row under the story              | 2019 / 12k+ / 4.8K+ / 98.4% (verify these claims) |
| `mission`   | `title` = heading, `description` = body (Markdown)                                       | "Our mission" block                    | Figma heading and two paragraphs                  |
| `vision`    | `title` = heading, `description` = body (Markdown)                                       | "Core values" / vision block           | Figma heading and paragraph                       |
| `values`    | `title` = heading; items: `title` = value name, `description` = explanation              | Numbered values list                   | "The Values Behind Our Platform" and six values   |

## `training`

| Section key | Fields used                                                       | Where it appears | Fallback                                                 |
| ----------- | ----------------------------------------------------------------- | ---------------- | -------------------------------------------------------- |
| `hero`      | `title`, `description` (inline Markdown), `imageUrl` (hero photo) | Training hero    | "Training That's Built Around Your Score." + Figma intro |

## `apply`

| Section key | Fields used                                                                       | Where it appears | Fallback                                                  |
| ----------- | --------------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------- |
| `hero`      | `title`, `description` (inline Markdown), `imageUrl` (first image of the collage) | Apply hero       | "Become a Verified, Approved Professional." + Figma intro |

## `contact` (also site-wide: footer on every page, home page structured data)

| Section key | Fields used                                                                                                                                                      | Where it appears                                                         | Fallback                                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `hero`      | `title`, `description` (inline Markdown), `imageUrl` (background photo)                                                                                          | Contact hero                                                             | "You Have Questions / We Have Answers" + "Questions about hiring a bookkeeper or joining the marketplace?…" |
| `details`   | items with `title` `Email` \| `Phone` \| `Address` and `description` = value (address: one line per line). Section title ignored.                                | Footer contact column; contact page Location / Email / Contact           | **None** – each line is hidden when absent or invalid. Footer shows a "Send us a message" link instead.     |
| `social`    | items with `title` = `Facebook` \| `X` (or `Twitter`) \| `Instagram` \| `LinkedIn` \| `YouTube` and `linkUrl` = profile URL (https only). Section title ignored. | Footer icons, contact page "Social Media", Organization `sameAs` on home | **None** – only platforms with a valid `https://` URL are shown                                             |

Email must look like an address and links as `mailto:`. Phone links as `tel:`
with every non-digit removed except a leading `+`; a phone without digits is
hidden.

## `services`

| Section key | Fields used                                                                             | Where it appears | Fallback                           |
| ----------- | --------------------------------------------------------------------------------------- | ---------------- | ---------------------------------- |
| `services`  | `title` = heading, `description` = intro; items: `title`, `description` (both required) | `/services`      | "Services" + six built-in services |

## `faq`

| Section key | Fields used                                                    | Where it appears                                                                                       | Fallback                                         |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `faq`       | items: `title` = question, `description` = answer (plain text) | `/faq` (with `FAQPage` structured data) and the FAQ accordion on home, contact and bookkeeper profiles | `home` → `faq`, then the five built-in questions |

## `privacy` and `terms`

| Section key | Fields used                                                  | Where it appears     | Fallback                                                                                                                                                                                             |
| ----------- | ------------------------------------------------------------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `body`      | `title` = page heading, `description` = full text (Markdown) | `/privacy`, `/terms` | "Privacy Policy" / "Terms of Service" heading with "This page is being prepared — contact us at …" (contact `details` email, else a link to `/contact`); the page is `noindex` until `body` has text |
