import Image from "next/image";
import { LandingHeader } from "@/features/landing/components/landing-header";
import { LandingFaqSection } from "@/features/landing/components/landing-faq-section";
import { Certification } from "@/features/landing/components/training";
import { assets } from "@/features/landing/constants";
import { fetchPageContent } from "@/features/marketplace/server";
import { renderInline } from "@/lib/markdown";
import { pageAssets } from "../assets";
import { ContactForm } from "../components/contact-form";
import { SiteShell } from "../components/site-shell";
import {
  contactFromSections,
  heroFromSections,
  type SocialPlatform,
} from "../lib/cms";
import styles from "../site-pages.module.css";

const socialIcons: Record<SocialPlatform, string> = {
  Facebook: pageAssets.contactFacebook,
  X: assets.x,
  Instagram: pageAssets.contactInstagram,
  LinkedIn: pageAssets.contactLinkedin,
  YouTube: assets.youtube,
};

/**
 * Contact page. Hero copy comes from CMS `contact` → `hero`; address, email,
 * phone and social links from `details` / `social` (each hidden when absent).
 */
export async function ContactPage() {
  const sections = (await fetchPageContent("contact"))?.sections;
  const hero = heroFromSections(sections);
  const { details, socials } = contactFromSections(sections);
  const hasDetails = Boolean(
    details.address?.length || details.email || details.phone || socials.length,
  );
  return (
    <SiteShell active="Contact" header={false}>
      <section className={styles.contactHero}>
        <Image
          src={hero.imageUrl ?? pageAssets.contactHero}
          alt=""
          fill
          sizes="100vw"
          priority
          className={styles.cover}
        />
        <div className={styles.contactShade} />
        <LandingHeader active="Contact" />
        <div className={styles.contactHeroBody}>
          <div className={styles.contactInfo}>
            <div className={styles.contactIntro}>
              <h1>
                {hero.title ?? (
                  <>
                    You Have Questions
                    <br />
                    <em>We Have Answers</em>
                  </>
                )}
                <Image
                  src={pageAssets.trainingHeroLine}
                  alt=""
                  width={666}
                  height={14}
                  className={styles.contactHeroLine}
                />
              </h1>
              <p>
                {hero.description
                  ? renderInline(hero.description)
                  : "Questions about hiring a bookkeeper or joining the marketplace? Send us a message and our team will get back to you."}
              </p>
            </div>
            {hasDetails ? (
              <div className={styles.contactDetails}>
                {details.address?.length ? (
                  <div>
                    <h2>Location</h2>
                    <address>
                      {details.address.map((line, index) => (
                        <span key={index}>
                          {index > 0 ? <br /> : null}
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>
                ) : null}
                {socials.length ? (
                  <div>
                    <h2>Social Media</h2>
                    <ul>
                      {socials.map(({ platform, url }) => (
                        <li key={platform}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${platform} (opens in new tab)`}
                            className="inline-flex items-center gap-[10px]"
                          >
                            <span className={styles.contactSocialIcon}>
                              <Image
                                src={socialIcons[platform]}
                                alt=""
                                width={12}
                                height={12}
                              />
                            </span>
                            {platform}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {details.email ? (
                  <div>
                    <h2>Email</h2>
                    <p>
                      <a href={`mailto:${details.email}`}>{details.email}</a>
                    </p>
                  </div>
                ) : null}
                {details.phone && details.phoneHref ? (
                  <div>
                    <h2>Contact</h2>
                    <p>
                      <a href={details.phoneHref}>{details.phone}</a>
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          <ContactForm />
        </div>
      </section>
      <LandingFaqSection />
      <Certification />
    </SiteShell>
  );
}
