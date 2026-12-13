import type { Metadata } from "next";
import Link from "next/link";
import { CertificateResult } from "@/features/content/components/certificate-result";
import { VerifyForm } from "@/features/content/components/verify-form";
import {
  normalizeCertificateId,
  verifyCertificate,
} from "@/features/content/server";
import { SiteShell } from "@/features/site-pages/components/site-shell";

export const metadata: Metadata = {
  title: "Certificate verification | The Bookkeepers Marketplace",
  robots: { index: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await verifyCertificate(id);
  let shownId = id;
  try {
    shownId = normalizeCertificateId(id);
  } catch {
    shownId = "";
  }

  return (
    <SiteShell active="Training">
      <section className="mx-auto flex w-full max-w-[640px] flex-col gap-6 px-4 py-16 sm:px-6">
        <h1 className="text-[34px] font-semibold text-[#102a2b]">
          Certificate verification
        </h1>
        {result === "unavailable" ? (
          <p
            role="alert"
            className="rounded-xl bg-[#fff7e6] p-5 text-[16px] text-[#8a5a00]"
          >
            We couldn’t check this certificate right now. Please try again in a
            few minutes.
          </p>
        ) : (
          <CertificateResult result={result} shownId={shownId} />
        )}
        <VerifyForm initial={shownId} />
        <Link href="/contact" className="text-[14px] underline">
          Contact us
        </Link>
      </section>
    </SiteShell>
  );
}
