"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LandingHeader } from "@/features/landing/components/landing-header";
import {
  CERTIFICATIONS,
  EXPERIENCE,
  INDUSTRIES,
  SORTS,
  hasActiveFilters,
  toSearchParams,
  type MarketplaceFilters,
} from "@/features/marketplace/lib/filters";
import {
  expertise,
  fullName,
  location,
  summary,
  SOFTWARE,
} from "@/features/marketplace/lib/view";
import type {
  BookkeeperPage,
  PublicBookkeeper,
} from "@/features/marketplace/types";
import { inviteHref, Photo } from "@/features/marketplace/components/shared";
import { pageAssets } from "../assets";
import styles from "../site-pages.module.css";

function FilterGroup({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className={styles.filterGroup}>
      <legend>{title}</legend>
      {options.map((option) => (
        <label
          className={value === option.value ? styles.filterSelected : ""}
          key={option.value || option.label}
        >
          <input
            type="radio"
            name={title}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function ProfessionalCard({ bookkeeper: b }: { bookkeeper: PublicBookkeeper }) {
  const name = fullName(b);
  const chips = expertise(b);
  const blurb = summary(b);
  const href = `/marketplace/${b._id}`;
  return (
    <article className={styles.professionalCard}>
      <div className={styles.cardPhoto}>
        <Photo
          src={b.profilePicture}
          name={name}
          sizes="(max-width: 767px) 40vw, 220px"
        />
      </div>
      <div className={styles.cardInfo}>
        <h2>
          <Link className={styles.cardLink} href={href}>
            {name}
          </Link>
        </h2>
        {b.professionalTitle ? <p>{b.professionalTitle}</p> : null}
        <p className={styles.cardMeta}>
          {location(b) ? (
            <>
              <Image src={pageAssets.location} alt="" width={16} height={16} />
              {location(b)}
            </>
          ) : null}
          {b.languages?.length ? (
            <>
              <Image src={pageAssets.dot} alt="" width={16} height={16} />
              {b.languages.join(" · ")}
            </>
          ) : null}
          {b.yearsOfExperience != null ? (
            <>
              <Image src={pageAssets.dot} alt="" width={16} height={16} />
              {b.yearsOfExperience}yr exp
            </>
          ) : null}
        </p>
        {blurb ? (
          <div className={styles.cardSummary}>
            <Image src={pageAssets.thunder} alt="" width={24} height={24} />
            <span>{blurb}</span>
          </div>
        ) : null}
        {chips.length ? (
          <div className={styles.expertise}>
            <strong>Expertise</strong>
            <div>
              {chips.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <div className={styles.cardActions}>
        {b.hourlyRate != null ? (
          <p>
            <strong>${b.hourlyRate}</strong>/hr
          </p>
        ) : null}
        {b.availability ? (
          <p className={styles.available}>•&nbsp; {b.availability}</p>
        ) : null}
        <Link href={href} className={styles.solidButton}>
          View Profile <span aria-hidden="true">→</span>
        </Link>
        <Link
          href={inviteHref(b._id)}
          prefetch={false}
          className={styles.cardActionLink}
        >
          Invite to Interview
        </Link>
        {b.projectsCompleted != null ? (
          <ul>
            <li>
              <Image src={pageAssets.work} alt="" width={16} height={16} />
              {b.projectsCompleted} Completed Projects
            </li>
          </ul>
        ) : null}
      </div>
    </article>
  );
}

function Pagination({
  meta,
  onPage,
}: {
  meta: BookkeeperPage["meta"];
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className={styles.filterGroup}>
      <button
        type="button"
        disabled={meta.page <= 1}
        onClick={() => onPage(meta.page - 1)}
      >
        ← Previous
      </button>{" "}
      <span>
        Page {meta.page} of {pages}
      </span>{" "}
      <button
        type="button"
        disabled={meta.page >= pages}
        onClick={() => onPage(meta.page + 1)}
      >
        Next →
      </button>
    </nav>
  );
}

export function MarketplaceBrowser({
  result,
  filters,
  failed = false,
}: {
  result: BookkeeperPage;
  filters: MarketplaceFilters;
  /** The API call failed: show an error with retry instead of "no results". */
  failed?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q);
  const timer = useRef<number | undefined>(undefined);

  function apply(next: Partial<MarketplaceFilters>) {
    // Any filter change returns to page 1; only explicit paging keeps it.
    const merged = { ...filters, page: 1, ...next };
    const qs = toSearchParams(merged).toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  // Debounce typing so each keystroke doesn't hit the API.
  useEffect(() => {
    if (query === filters.q) return;
    timer.current = window.setTimeout(() => apply({ q: query.trim() }), 400);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- apply reads current props
  }, [query]);

  // Keep the box in sync when the URL changes elsewhere (reset, back button):
  // adjust state during render rather than in an effect.
  const [syncedQ, setSyncedQ] = useState(filters.q);
  if (syncedQ !== filters.q) {
    setSyncedQ(filters.q);
    setQuery(filters.q);
  }

  function reset() {
    setQuery("");
    startTransition(() => router.replace(pathname, { scroll: false }));
  }

  const { data, meta } = result;
  const filtered = hasActiveFilters(filters);

  return (
    <>
      <section className={styles.marketHero}>
        <Image
          src={pageAssets.marketplaceHero}
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.cover}
        />
        <div className={styles.heroShade} />
        <LandingHeader active="Marketplace" />
        <div className={styles.marketHeroContent}>
          <h1>
            Every professional
            <br />
            here <em>has earned their</em> place.
            <Image
              src={pageAssets.marketplaceUnderline}
              alt=""
              width={536}
              height={14}
              className={styles.marketUnderline}
            />
          </h1>
          <p>
            No self-reported profiles. No unverified credentials. Every
            bookkeeper listed here has passed our 7-stage vetting pipeline —
            assessed, trained, mentored, and approved.
          </p>
          <div className={styles.searchBox}>
            <Image src={pageAssets.search} alt="" width={24} height={24} />
            <label className="sr-only" htmlFor="professional-search">
              Search by name, city or specialization
            </label>
            <input
              id="professional-search"
              type="search"
              placeholder="Search by name, city or specialization"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className={styles.quickFilters}>
            <label>
              Industry
              <select
                value={filters.industry}
                onChange={(e) => apply({ industry: e.target.value })}
              >
                <option value="">All Industries</option>
                {INDUSTRIES.map((x) => (
                  <option key={x.value} value={x.value}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Software
              <select
                value={filters.software}
                onChange={(e) => apply({ software: e.target.value })}
              >
                <option value="">All software</option>
                {SOFTWARE.map((x) => (
                  <option key={x.value} value={x.value}>
                    {x.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>
      <div className={`${styles.container} ${styles.marketLayout}`}>
        <aside aria-label="Filter professionals" className={styles.filters}>
          <FilterGroup
            title="SORT BY"
            options={SORTS.map((s) => ({ label: s.label, value: s.key }))}
            value={filters.sort}
            onChange={(sort) =>
              apply({ sort: sort as MarketplaceFilters["sort"] })
            }
          />
          <FilterGroup
            title="Industry"
            options={[{ label: "All Industries", value: "" }, ...INDUSTRIES]}
            value={filters.industry}
            onChange={(industry) => apply({ industry })}
          />
          <FilterGroup
            title="Certification"
            options={[
              { label: "All Certifications", value: "" },
              ...CERTIFICATIONS,
            ]}
            value={filters.certification}
            onChange={(certification) => apply({ certification })}
          />
          <div className={styles.filterGroup}>
            <p>Min. Experience</p>
            <div className={styles.experience}>
              {EXPERIENCE.map((item) => (
                <button
                  type="button"
                  aria-pressed={filters.minExperience === item.value}
                  key={item.label}
                  onClick={() => apply({ minExperience: item.value })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className={styles.resetButton} onClick={reset}>
            Reset Filters
          </button>
        </aside>
        <div className={styles.results} aria-live="polite" aria-busy={pending}>
          {failed ? (
            <div className={styles.noResults}>
              <h2>We couldn’t load professionals.</h2>
              <p>Please check your connection and try again.</p>
              <button type="button" onClick={() => router.refresh()}>
                Try again
              </button>
            </div>
          ) : data.length ? (
            <>
              <p className="sr-only">
                {meta.total} professional{meta.total === 1 ? "" : "s"} found
              </p>
              {data.map((b) => (
                <ProfessionalCard key={b._id} bookkeeper={b} />
              ))}
              <Pagination meta={meta} onPage={(page) => apply({ page })} />
            </>
          ) : (
            <div className={styles.noResults}>
              <h2>
                {filtered
                  ? "No professionals match your filters."
                  : "No professionals are listed yet."}
              </h2>
              <p>
                {filtered
                  ? "Try another search or reset your filters."
                  : "Approved bookkeepers will appear here."}
              </p>
              {filtered ? (
                <button type="button" onClick={reset}>
                  Reset Filters
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
