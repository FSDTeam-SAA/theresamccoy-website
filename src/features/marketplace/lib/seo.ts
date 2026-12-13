import type { PublicBookkeeper, ReviewsResponse } from "../types";
import { fullName, location, summary } from "./view";

const https = (url?: string) =>
  url && /^https:\/\//i.test(url) ? url : undefined;

/**
 * schema.org `ProfessionalService` for a public profile page. Only fields the
 * page already shows publicly; never contact details. `aggregateRating` only
 * when the bookkeeper has reviews.
 */
export function professionalJsonLd(
  b: PublicBookkeeper,
  reviews: ReviewsResponse,
  url: string,
) {
  const { averageRating, totalReviews } = reviews.summary;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: fullName(b),
    url,
    description: summary(b, 300) || undefined,
    image: https(b.profilePicture),
    ...(b.professionalTitle ? { slogan: b.professionalTitle } : {}),
    ...(b.city || b.state
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: b.city || undefined,
            addressRegion: b.state || undefined,
          },
          areaServed: location(b),
        }
      : {}),
    ...(b.languages?.length ? { knowsLanguage: b.languages } : {}),
    ...(b.hourlyRate != null ? { priceRange: `$${b.hourlyRate}/hr` } : {}),
    ...(totalReviews > 0 && averageRating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(averageRating.toFixed(1)),
            reviewCount: totalReviews,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };
}
