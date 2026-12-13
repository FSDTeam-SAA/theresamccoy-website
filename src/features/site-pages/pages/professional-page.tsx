import Image from "next/image";
import Link from "next/link";
import { ShareLinks } from "@/components/share-links";
import { Certification } from "@/features/landing/components/training";
import { LandingFaqSection } from "@/features/landing/components/landing-faq-section";
import { inviteHref, Photo } from "@/features/marketplace/components/shared";
import { professionalJsonLd } from "@/features/marketplace/lib/seo";
import {
  expertise,
  formatRating,
  fullName,
  location,
} from "@/features/marketplace/lib/view";
import type {
  PublicBookkeeper,
  ReviewsResponse,
} from "@/features/marketplace/types";
import { JsonLd } from "@/lib/json-ld";
import { siteUrl } from "@/lib/site";
import { pageAssets } from "../assets";
import { SiteShell } from "../components/site-shell";
import styles from "../site-pages.module.css";

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export function ProfessionalPage({
  bookkeeper: b,
  reviews,
}: {
  bookkeeper: PublicBookkeeper;
  reviews: ReviewsResponse;
}) {
  const name = fullName(b);
  const url = siteUrl(`/marketplace/${b._id}`);
  const first = b.firstName || "this bookkeeper";
  const skills = expertise(b, 24);
  const { averageRating, totalReviews } = reviews.summary;
  const metrics: [string | number, string][] = [
    ...(totalReviews
      ? [[formatRating(averageRating), "CURRENT RATING"] as [string, string]]
      : []),
    ...(b.projectsCompleted != null
      ? [[b.projectsCompleted, "PROJECTS DONE"] as [number, string]]
      : []),
    ...(b.yearsOfExperience != null
      ? [[`${b.yearsOfExperience}yr`, "EXPERIENCE"] as [string, string]]
      : []),
    ...(b.hourlyRate != null
      ? [[`$${b.hourlyRate}/hr`, "Rate"] as [string, string]]
      : []),
  ];
  return (
    <SiteShell active="Marketplace">
      <JsonLd data={professionalJsonLd(b, reviews, url)} />
      <div className={`${styles.container} ${styles.profile}`}>
        <section className={`${styles.profilePanel} ${styles.profileHeader}`}>
          <div className={styles.profileIdentity}>
            <div className={styles.profilePhoto}>
              <Photo
                src={b.profilePicture}
                name={name}
                sizes="(max-width: 767px) 35vw, 200px"
                priority
              />
            </div>
            <div>
              <h1>{name}</h1>
              {b.professionalTitle ? <p>{b.professionalTitle}</p> : null}
              <p className={styles.cardMeta}>
                {location(b) ? (
                  <>
                    <Image
                      src={pageAssets.location}
                      alt=""
                      width={16}
                      height={16}
                    />
                    {location(b)}
                  </>
                ) : null}
                {b.languages?.length ? (
                  <>
                    <Image src={pageAssets.dot} alt="" width={16} height={16} />
                    {b.languages.join(" · ")}
                  </>
                ) : null}
              </p>
              {b.availability ? (
                <p className={styles.available}>{b.availability}</p>
              ) : null}
            </div>
          </div>
          {metrics.length ? (
            <div className={styles.profileMetrics}>
              {metrics.map(([value, label]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>
        <ShareLinks
          url={url}
          title={`${name}${b.professionalTitle ? `, ${b.professionalTitle}` : ""}`}
        />
        {b.professionalBio || b.ownWordsQuote ? (
          <section className={styles.profilePanel}>
            <h2>ABOUT</h2>
            {b.professionalBio ? <p>{b.professionalBio}</p> : null}
            {b.ownWordsQuote ? (
              <blockquote>“{b.ownWordsQuote}”</blockquote>
            ) : null}
          </section>
        ) : null}
        <div className={styles.profileSkillsRow}>
          <section className={styles.profilePanel}>
            <h2>SKILLS &amp; EXPERTISE</h2>
            {skills.length ? (
              <ul className={styles.profileTags}>
                {skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            ) : (
              <p>No skills listed yet.</p>
            )}
            {b.assessmentHighlights?.length ? (
              <ul>
                {b.assessmentHighlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            ) : null}
          </section>
          <aside className={styles.hire}>
            <h2>Hire {first}</h2>
            <p>
              Sign in as a business owner to send
              <br /> an interview request.
            </p>
            <Link href={inviteHref(b._id)} prefetch={false}>
              Sign in to Hire&nbsp; →
            </Link>
          </aside>
        </div>
        {b.certifications?.length ? (
          <section className={styles.profilePanel}>
            <h2>CERTIFICATIONS</h2>
            <ul className={styles.certList}>
              {b.certifications.map((cert) => (
                <li key={`${cert.title}-${cert.year ?? ""}`}>
                  <Image
                    src={pageAssets.verified}
                    alt=""
                    width={24}
                    height={24}
                  />
                  <div>
                    <strong>{cert.title}</strong>
                    {cert.issuer ? <p>{cert.issuer}</p> : null}
                  </div>
                  {cert.year ? <span>{cert.year}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {b.portfolio?.length ? (
          <section className={styles.profilePanel}>
            <h2>PORTFOLIO</h2>
            <ul className={styles.portfolioList}>
              {b.portfolio.map((item) => (
                <li key={item.title}>
                  <Image
                    src={pageAssets.document}
                    alt=""
                    width={20}
                    height={20}
                  />
                  <div>
                    <strong>{item.title}</strong>
                    {item.description ? <p>{item.description}</p> : null}
                  </div>
                  {item.department ? (
                    <span>{item.department.toUpperCase()}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <section className={styles.reviewGrid} aria-label="Reviews">
          {reviews.data.length ? (
            reviews.data.map((review) => (
              <article className={styles.review} key={review._id}>
                <div>
                  <strong>{review.rating.toFixed(1)}</strong>
                  <span
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(Math.round(review.rating))}
                  </span>
                  <time dateTime={review.createdAt}>
                    {monthYear(review.createdAt)}
                  </time>
                </div>
                <p>“{review.comment}”</p>
                <span>
                  {[review.reviewerId?.firstName, review.reviewerId?.lastName]
                    .filter(Boolean)
                    .join(" ") || "Verified client"}
                  {review.engagementId?.projectTitle
                    ? ` · ${review.engagementId.projectTitle}`
                    : ""}
                </span>
              </article>
            ))
          ) : (
            <p>No reviews yet.</p>
          )}
        </section>
      </div>
      <Certification />
      <LandingFaqSection />
    </SiteShell>
  );
}
