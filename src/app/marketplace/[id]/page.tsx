import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfessionalPage } from "@/features/site-pages/pages/professional-page";
import { fetchBookkeeper, fetchReviews } from "@/features/marketplace/server";
import { fullName, summary } from "@/features/marketplace/lib/view";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const bookkeeper = await fetchBookkeeper(id).catch(() => null);
  if (!bookkeeper) return { title: "Bookkeeper | The Bookkeepers Marketplace" };
  const name = fullName(bookkeeper);
  return {
    title: `${name}${bookkeeper.professionalTitle ? `, ${bookkeeper.professionalTitle}` : ""} | The Bookkeepers Marketplace`,
    description: summary(bookkeeper, 160) || undefined,
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const bookkeeper = await fetchBookkeeper(id);
  if (!bookkeeper) notFound();
  const reviews = await fetchReviews(bookkeeper.userId);
  return <ProfessionalPage bookkeeper={bookkeeper} reviews={reviews} />;
}
