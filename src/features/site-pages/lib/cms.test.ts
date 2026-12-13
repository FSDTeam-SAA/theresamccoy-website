/** @jest-environment node */
import {
  aboutFromSections,
  contactFromSections,
  heroFromSections,
  legalFromSections,
  safeHttpsUrl,
  telHref,
} from "./cms";

const MEDIA = process.env.NEXT_PUBLIC_MEDIA_URL;
afterEach(() => {
  if (MEDIA === undefined) delete process.env.NEXT_PUBLIC_MEDIA_URL;
  else process.env.NEXT_PUBLIC_MEDIA_URL = MEDIA;
});

describe("contact details", () => {
  it("reads email, phone and address and hides anything absent", () => {
    expect(
      contactFromSections([
        {
          key: "details",
          title: "Contact details",
          items: [
            { title: "Email", description: " hello@tbm.example " },
            { title: "phone", description: "+1 (308) 555-0121" },
            { title: "Address", description: "1 Main St\n\n Springfield " },
          ],
        },
      ]).details,
    ).toEqual({
      email: "hello@tbm.example",
      phone: "+1 (308) 555-0121",
      phoneHref: "tel:+13085550121",
      address: ["1 Main St", "Springfield"],
    });
    expect(contactFromSections(undefined)).toEqual({
      details: {},
      socials: [],
    });
  });

  it("drops invalid emails and phones without digits instead of guessing", () => {
    const { details } = contactFromSections([
      {
        key: "details",
        items: [
          { title: "Email", description: "not an email" },
          { title: "Email", description: "a@b.co<script>" },
          { title: "Phone", description: "call us" },
          { title: "Address", description: "   " },
          { title: "Fax", description: "123" },
        ],
      },
    ]);
    expect(details).toEqual({});
  });

  it("builds tel: links from digits, keeping only a leading +", () => {
    expect(telHref("(308) 555-0121")).toBe("tel:3085550121");
    expect(telHref(" +44 20 7946 0958 ")).toBe("tel:+442079460958");
    expect(telHref("555 +1")).toBe("tel:5551");
    expect(telHref("none")).toBeUndefined();
    expect(telHref(undefined)).toBeUndefined();
  });
});

describe("social links", () => {
  it("keeps known platforms with https URLs, in a fixed order, once each", () => {
    const { socials } = contactFromSections([
      {
        key: "social",
        items: [
          { title: "YouTube", linkUrl: "https://youtube.com/@tbm" },
          { title: "Twitter", linkUrl: "https://x.com/tbm" },
          { title: "facebook", linkUrl: "https://facebook.com/tbm" },
          { title: "Facebook", linkUrl: "https://facebook.com/other" },
          { title: "TikTok", linkUrl: "https://tiktok.com/@tbm" },
        ],
      },
    ]);
    expect(socials).toEqual([
      { platform: "Facebook", url: "https://facebook.com/tbm" },
      { platform: "X", url: "https://x.com/tbm" },
      { platform: "YouTube", url: "https://youtube.com/@tbm" },
    ]);
  });

  it("rejects non-https, scriptable and credentialed URLs", () => {
    const { socials } = contactFromSections([
      {
        key: "social",
        items: [
          { title: "Facebook", linkUrl: "http://facebook.com/tbm" },
          { title: "X", linkUrl: "javascript:alert(1)" },
          { title: "Instagram", linkUrl: "https://user:pw@instagram.com/x" },
          { title: "LinkedIn", linkUrl: "//linkedin.com/company/tbm" },
          { title: "YouTube" },
        ],
      },
    ]);
    expect(socials).toEqual([]);
    expect(safeHttpsUrl(" https://linkedin.com/company/tbm ")).toBe(
      "https://linkedin.com/company/tbm",
    );
    expect(safeHttpsUrl("data:text/html,hi")).toBeUndefined();
  });
});

describe("hero", () => {
  it("returns trimmed CMS copy and leaves blanks for the built-in copy", () => {
    expect(
      heroFromSections([
        { key: "hero", title: " Hire with confidence ", description: "  " },
      ]),
    ).toEqual({
      title: "Hire with confidence",
      description: undefined,
      imageUrl: undefined,
    });
    expect(heroFromSections(undefined)).toEqual({});
    expect(heroFromSections([{ key: "faq", title: "Not the hero" }])).toEqual(
      {},
    );
  });

  it("uses the image only when next/image may load its host", () => {
    process.env.NEXT_PUBLIC_MEDIA_URL = "https://media.example.com";
    const hero = (imageUrl: string) =>
      heroFromSections([{ key: "hero", title: "T", imageUrl }]).imageUrl;
    expect(hero("https://media.example.com/hero.jpg")).toBe(
      "https://media.example.com/hero.jpg",
    );
    expect(hero("https://res.cloudinary.com/x/hero.jpg")).toBe(
      "https://res.cloudinary.com/x/hero.jpg",
    );
    expect(hero("https://evil.example/hero.jpg")).toBeUndefined();
    expect(hero("http://res.cloudinary.com/x/hero.jpg")).toBeUndefined();
    expect(hero("/images/local.png")).toBeUndefined();
  });
});

describe("about", () => {
  it("maps blocks and complete list items, falling back per field", () => {
    const about = aboutFromSections([
      { key: "story", title: "Our story", description: "**Bold** start" },
      {
        key: "stats",
        title: "Stats",
        items: [
          { title: "2020", description: "Founded" },
          { title: "No label" },
          { title: "1", description: "a" },
          { title: "2", description: "b" },
          { title: "3", description: "c" },
          { title: "4", description: "d" },
        ],
      },
      {
        key: "values",
        title: "  ",
        items: [{ title: "Trust", description: "x" }],
      },
    ]);
    expect(about.story).toEqual({ title: "Our story", body: "**Bold** start" });
    expect(about.stats).toHaveLength(4);
    expect(about.stats?.[0]).toEqual({ title: "2020", description: "Founded" });
    expect(about.mission).toEqual({ title: undefined, body: undefined });
    expect(about.values).toEqual({
      title: undefined,
      items: [{ title: "Trust", description: "x" }],
    });
    expect(aboutFromSections([]).stats).toBeUndefined();
  });
});

describe("legal pages", () => {
  it("needs body text to count as published", () => {
    expect(
      legalFromSections([
        { key: "body", title: "Privacy", description: "## Data\n\nWe..." },
      ]),
    ).toEqual({ title: "Privacy", body: "## Data\n\nWe..." });
    expect(legalFromSections([{ key: "body", title: "Privacy" }])).toBeNull();
    expect(legalFromSections([{ key: "other", description: "x" }])).toBeNull();
    expect(legalFromSections(undefined)).toBeNull();
  });
});
