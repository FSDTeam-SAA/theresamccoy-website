"use client";

import Image from "next/image";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { assets } from "../constants";
import { DEFAULT_FAQ, type FaqItem } from "../lib/faq";
import styles from "../landing.module.css";

export function LandingFaq({
  items = DEFAULT_FAQ,
  headingLevel = 2,
}: {
  items?: FaqItem[];
  /** 1 on the standalone FAQ page, where this is the main heading. */
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section
      className={`${styles.content} ${styles.faq}`}
      aria-labelledby="faq-heading"
      id="faq"
    >
      <div className={styles.faqPicture}>
        <div className={styles.faqPhotoCrop}>
          <Image
            src={assets.faq}
            alt="A bookkeeper reviewing accounts on a laptop"
            width={638}
            height={955}
            sizes="(max-width: 767px) 80vw, 25vw"
          />
        </div>
      </div>
      <div className={styles.faqContent}>
        <Heading id="faq-heading" className={styles.serifHeading}>
          Frequently Asked Questions
        </Heading>
        <Accordion
          type="single"
          collapsible
          defaultValue="question-0"
          className={styles.accordion}
        >
          {items.map(({ question, answer }, index) => (
            <AccordionItem
              value={`question-${index}`}
              key={`${index}-${question}`}
            >
              <AccordionTrigger className={styles.faqTrigger}>
                {question}
                <span className={styles.faqIndicator} aria-hidden="true">
                  <Image
                    src={assets.plus}
                    alt=""
                    width={24}
                    height={24}
                    className={styles.faqPlus}
                  />
                  <Image
                    src={assets.minus}
                    alt=""
                    width={24}
                    height={24}
                    className={styles.faqMinus}
                  />
                </span>
              </AccordionTrigger>
              <AccordionContent className={styles.faqAnswer}>
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
