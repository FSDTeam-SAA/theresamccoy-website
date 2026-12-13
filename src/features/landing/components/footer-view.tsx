import Image from "next/image";
import Link from "next/link";
import { NewsletterSignup } from "@/features/content/newsletter-signup";
import type {
  SiteContact,
  SocialPlatform,
} from "@/features/site-pages/lib/cms";
import { SITE_NAME } from "@/lib/site";
import { assets, navigation } from "../constants";
import styles from "../landing.module.css";

const socialIcons: Record<SocialPlatform, string> = {
  Facebook: assets.facebook,
  X: assets.x,
  Instagram: assets.instagram,
  LinkedIn: assets.linkedin,
  YouTube: assets.youtube,
};

export type FooterVariant = {
  logoSrc?: string;
  facebookSrc?: string;
  compactLogo?: boolean;
};

/** Presentational footer; `LandingFooter` loads the CMS contact details for it. */
export function FooterView({
  contact,
  logoSrc = assets.logo,
  facebookSrc = assets.facebook,
  compactLogo = false,
}: FooterVariant & { contact: SiteContact }) {
  const { details, socials } = contact;
  const hasDetails = Boolean(
    details.email || details.phone || details.address?.length,
  );
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link
              href="/"
              className={`${styles.logo} ${compactLogo ? styles.footerCompactLogo : ""}`}
              aria-label="The Bookkeepers Marketplace home"
            >
              <Image
                src={logoSrc}
                alt="The Bookkeepers Marketplace"
                width={compactLogo ? 1254 : 2720}
                height={compactLogo ? 1254 : 880}
              />
            </Link>
            <p>
              MyCPA OnCall connects business owners with fully vetted
              bookkeeping professionals
            </p>
            {socials.length ? (
              <ul className={styles.socials} aria-label="Social media">
                {socials.map(({ platform, url }) => (
                  <li key={platform}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${platform} (opens in new tab)`}
                      className={styles.socialIcon}
                    >
                      <Image
                        src={
                          platform === "Facebook"
                            ? facebookSrc
                            : socialIcons[platform]
                        }
                        alt=""
                        width={24}
                        height={24}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <NewsletterSignup />
          </div>
          <div>
            <h3>Website</h3>
            <nav aria-label="Footer navigation" className={styles.footerLinks}>
              {[
                navigation[0],
                navigation[1],
                navigation[3],
                navigation[2],
                navigation[4],
                navigation[5],
                navigation[6],
              ].map(({ label, href }) => (
                <Link key={label} href={href}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <h3>Support</h3>
            <nav aria-label="Support" className={styles.footerLinks}>
              <Link href="/apply">Bookkeeper</Link>
              <Link href="/marketplace">Explore</Link>
              <Link href="/services">Services</Link>
              <Link href="/resources">Resources</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/verify">Verify a certificate</Link>
            </nav>
          </div>

          <div className={styles.footerContact}>
            <h3>Contact</h3>
            <address className={`${styles.contactList} not-italic`}>
              {details.email ? (
                <a href={`mailto:${details.email}`}>
                  <Image src={assets.email} alt="" width={24} height={24} />
                  <span>{details.email}</span>
                </a>
              ) : null}
              {details.address?.length ? (
                <div>
                  <Image src={assets.address} alt="" width={24} height={24} />
                  <span>
                    {details.address.map((line, index) => (
                      <span key={index}>
                        {index > 0 ? <br /> : null}
                        {line}
                      </span>
                    ))}
                  </span>
                </div>
              ) : null}
              {details.phone && details.phoneHref ? (
                <a href={details.phoneHref}>
                  <Image src={assets.phone} alt="" width={24} height={24} />
                  <span>{details.phone}</span>
                </a>
              ) : null}
              {hasDetails ? null : (
                <Link href="/contact">Send us a message</Link>
              )}
            </address>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <Image
            src={assets.divider}
            alt=""
            width={1556}
            height={1}
            className={styles.footerDivider}
          />
          <div className={styles.footerLegal}>
            <p>
              © {new Date().getFullYear()}&nbsp; {SITE_NAME}. All rights
              reserved.
            </p>
            <nav aria-label="Legal" className={styles.legalLinks}>
              <Link href="/privacy">Privacy Policy</Link>
              <Image src={assets.dot} alt="" width={4} height={4} />
              <Link href="/terms">Terms of Service</Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
