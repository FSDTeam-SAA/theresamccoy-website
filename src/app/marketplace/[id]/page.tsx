import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfessionalPage } from "@/features/site-pages/pages/professional-page";
import { fetchBookkeeper, fetchReviews } from "@/features/marketplace/server";
import { fullName, summary } from "@/features/marketplace/lib/view";
import { openGraph } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const bookkeeper = await fetchBookkeeper(id).catch(() => null);
  if (!bookkeeper) return { title: "Bookkeeper | The Bookkeepers Marketplace" };
  const name = fullName(bookkeeper);
  const title = `${name}${bookkeeper.professionalTitle ? `, ${bookkeeper.professionalTitle}` : ""}`;
  const description = summary(bookkeeper, 160) || undefined;
  const path = `/marketplace/${bookkeeper._id}`;
  const photo = bookkeeper.profilePicture?.startsWith("https://")
    ? bookkeeper.profilePicture
    : undefined;
  return {
    title: `${title} | The Bookkeepers Marketplace`,
    description,
    alternates: { canonical: path },
    openGraph: openGraph({
      type: "profile",
      title,
      description,
      url: path,
      firstName: bookkeeper.firstName,
      lastName: bookkeeper.lastName,
      ...(photo ? { images: [{ url: photo, alt: name }] } : {}),
    }),
    // A profile photo is a portrait, not a wide card.
    twitter: { card: photo ? "summary" : "summary_large_image" },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const bookkeeper = await fetchBookkeeper(id);
  if (!bookkeeper) notFound();
  const reviews = await fetchReviews(bookkeeper.userId);
  return <ProfessionalPage bookkeeper={bookkeeper} reviews={reviews} />;
}
