/**
 * FAQ content. Editable in the admin CMS as the `faq` section of the `faq`
 * page (each item: title = question, description = answer). The `faq` section
 * of the `home` page is read next (where FAQs were kept first), then the
 * fallback below, which is used until an admin publishes content.
 */
export type FaqItem = { question: string; answer: string };

export const DEFAULT_FAQ: FaqItem[] = [
  {
    question: "How are bookkeepers vetted?",
    answer:
      "Every bookkeeper submits an application and resume, completes a scored skills assessment, finishes our training, and is reviewed and approved by our team before appearing in the marketplace.",
  },
  {
    question: "How do I hire a bookkeeper?",
    answer:
      "Create a business account and complete the intake form. After approval you receive matched bookkeepers, can request an interview, and move on to a contract once you've found the right fit.",
  },
  {
    question: "What does it cost to hire through the marketplace?",
    answer:
      "Browsing is free. When you and the bookkeeper have both signed the contract, you pay a one-time 10% platform fee on the project value to start the engagement.",
  },
  {
    question: "When can I see a bookkeeper's contact details?",
    answer:
      "Contact details stay private until the contract is signed by both parties and the platform fee is paid. After that, messaging and contact details are unlocked.",
  },
  {
    question: "I'm a bookkeeper. How do I get listed?",
    answer:
      "Sign up as a bookkeeper, complete your application and the skills assessment, and complete our training. Once approved, your profile appears in the marketplace.",
  },
];

type ContentSection = {
  key: string;
  items?: { title?: string; description?: string }[];
};

/** Reads the `faq` section from a CMS page; `null` when absent or empty. */
export function faqFromSections(sections?: ContentSection[]): FaqItem[] | null {
  const items = sections
    ?.find((section) => section.key === "faq")
    ?.items?.flatMap((item) =>
      item.title?.trim() && item.description?.trim()
        ? [{ question: item.title.trim(), answer: item.description.trim() }]
        : [],
    );
  return items?.length ? items : null;
}

/** CMS `faq` page, then `home` page, then the built-in questions. */
export function resolveFaq(
  faqSections?: ContentSection[],
  homeSections?: ContentSection[],
): FaqItem[] {
  return (
    faqFromSections(faqSections) ?? faqFromSections(homeSections) ?? DEFAULT_FAQ
  );
}

/** schema.org `FAQPage` for the questions shown on the page. */
export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
