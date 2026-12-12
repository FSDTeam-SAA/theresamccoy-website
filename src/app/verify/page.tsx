import type { Metadata } from "next";
import { VerifyForm } from "@/features/content/components/verify-form";
import { SiteShell } from "@/features/site-pages/components/site-shell";

export const metadata: Metadata = {
  title: "Verify a certificate | The Bookkeepers Marketplace",
  description: "Check that a bookkeeper's training certificate is genuine.",
};

export default function Page() {
  return (
    <SiteShell active="Training">
      <section className="mx-auto flex w-full max-w-[640px] flex-col gap-5 px-4 py-20 sm:px-6">
        <h1 className="text-[38px] font-semibold text-[#102a2b]">
          Verify a certificate
        </h1>
        <p className="text-[17px] text-[#4d5a6d]">
          Enter the certificate ID printed on the bookkeeper’s certificate to
          confirm it is genuine.
        </p>
        <VerifyForm />
      </section>
    </SiteShell>
  );
}
