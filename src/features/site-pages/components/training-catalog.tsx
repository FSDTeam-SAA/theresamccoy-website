import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/features/marketplace/components/shared";
import {
  fetchCatalog,
  fetchPlans,
  fetchTracks,
} from "@/features/marketplace/server";
import type { PublicTrack } from "@/features/marketplace/types";
import { isAllowedImageUrl } from "@/lib/remote-image";
import styles from "../site-pages.module.css";

const usd = (amount: number) =>
  amount > 0
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      }).format(amount)
    : "Free";

/** Published courses (GET /course/catalog/public). Renders nothing when empty. */
export async function CourseCatalog() {
  const courses = await fetchCatalog();
  if (!courses.length) return null;
  return (
    <section
      className={`${styles.container} ${styles.catalog}`}
      aria-labelledby="catalog-heading"
    >
      <h2 id="catalog-heading" className={styles.serifTitle}>
        Courses You Can Take Today
      </h2>
      <ul className={styles.catalogGrid}>
        {courses.map((course) => (
          <li key={course._id} className={styles.catalogCard}>
            <div className={styles.catalogPhoto}>
              <Photo
                src={course.photo}
                name={course.name}
                sizes="(max-width: 767px) 90vw, 320px"
              />
            </div>
            <div>
              {course.level ? <small>{course.level}</small> : null}
              <h3>{course.name}</h3>
              {course.instructor ? <p>with {course.instructor}</p> : null}
              {course.description ? <p>{course.description}</p> : null}
              <strong>{usd(course.price ?? 0)}</strong>
            </div>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/signup">Create a bookkeeper account to enroll →</Link>
      </p>
    </section>
  );
}

/** Presentational list of tracks; renders nothing when empty. */
export function TrackList({ tracks }: { tracks: PublicTrack[] }) {
  if (!tracks.length) return null;
  return (
    <section
      className={`${styles.container} ${styles.catalog}`}
      aria-labelledby="tracks-heading"
    >
      <h2 id="tracks-heading" className={styles.serifTitle}>
        Specialization tracks
      </h2>
      <ul className={styles.catalogGrid}>
        {tracks.map((track) => {
          const courses = track.courseIds ?? [];
          return (
            <li key={track._id} className={styles.catalogCard}>
              {isAllowedImageUrl(track.photo) ? (
                <div className={styles.catalogPhoto}>
                  <Image
                    src={track.photo}
                    alt={track.name}
                    fill
                    sizes="(max-width: 767px) 90vw, 320px"
                  />
                </div>
              ) : null}
              <div>
                <h3>{track.name}</h3>
                {track.description ? <p>{track.description}</p> : null}
                <strong>
                  {courses.length} {courses.length === 1 ? "course" : "courses"}
                </strong>
                {courses.length ? (
                  <ul>
                    {courses.map((course) => (
                      <li key={course._id}>
                        {course.name}
                        {course.level ? ` (${course.level})` : ""}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <Link href="/signup">
                Start the {track.name} track <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Published tracks (GET /track/public). Hidden when the API fails or none exist. */
export async function SpecializationTracks() {
  return <TrackList tracks={await fetchTracks()} />;
}

/** Subscription plans (GET /subscribe). Renders nothing when none exist. */
export async function PricingPlans() {
  const plans = await fetchPlans();
  if (!plans.length) return null;
  return (
    <section
      className={`${styles.container} ${styles.catalog}`}
      aria-labelledby="plans-heading"
    >
      <h2 id="plans-heading" className={styles.serifTitle}>
        Plans &amp; Pricing
      </h2>
      <ul className={styles.catalogGrid}>
        {plans.map((plan) => (
          <li key={plan._id} className={styles.catalogCard}>
            <div>
              <h3>{plan.planName}</h3>
              <strong>{usd(plan.price)}</strong>
              {plan.features?.length ? (
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
