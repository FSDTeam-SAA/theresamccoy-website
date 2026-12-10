import Link from "next/link";
import { Photo } from "@/features/marketplace/components/shared";
import { fetchCatalog, fetchPlans } from "@/features/marketplace/server";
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
