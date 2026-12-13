import { fetchPageContent } from "@/features/marketplace/server";
import { heroFromSections } from "@/features/site-pages/lib/cms";
import { getSiteContact } from "@/features/site-pages/lib/site-contact";
import { JsonLd } from "@/lib/json-ld";
import { organizationJsonLd } from "@/lib/site";
import { Hero } from "../components/hero";
import { Marketplace } from "../components/marketplace";
import { Evidence } from "../components/evidence";
import { Testimonials } from "../components/testimonials";
import { Certification, Training } from "../components/training";
import { LandingFaqSection } from "../components/landing-faq-section";
import { LandingFooter } from "../components/landing-footer";
import { assets } from "../constants";
import styles from "../landing.module.css";

export async function LandingPage() {
  const [home, contact] = await Promise.all([
    fetchPageContent("home"),
    getSiteContact(),
  ]);
  return (
    <div className={styles.landing}>
      <JsonLd
        data={organizationJsonLd({
          logoPath: assets.logo,
          sameAs: contact.socials.map((social) => social.url),
        })}
      />
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>
      <main id="main-content" tabIndex={-1}>
        <Hero hero={heroFromSections(home?.sections)} />
        <Marketplace />
        <Evidence />
        <Testimonials />
        <Training />
        <Certification />
        <LandingFaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
