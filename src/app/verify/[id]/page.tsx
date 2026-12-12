import type { Metadata } from "next";
import Link from "next/link";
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

const date = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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
        ) : result.valid ? (
          <div
            role="status"
            className="rounded-2xl border border-[#a0ce97] bg-[#effff1] p-6"
          >
            <p className="text-[18px] font-semibold text-[#00832c]">
              ✓ This certificate is genuine
            </p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[16px]">
              <dt className="text-[#4d5a6d]">Awarded to</dt>
              <dd className="font-medium text-[#102a2b]">
                {result.holderName || "—"}
              </dd>
              <dt className="text-[#4d5a6d]">Course</dt>
              <dd className="text-[#102a2b]">
                {result.courseName ?? result.title}
              </dd>
              {result.instructor ? (
                <>
                  <dt className="text-[#4d5a6d]">Instructor</dt>
                  <dd className="text-[#102a2b]">{result.instructor}</dd>
                </>
              ) : null}
              <dt className="text-[#4d5a6d]">Issued</dt>
              <dd className="text-[#102a2b]">{date(result.issueDate)}</dd>
              <dt className="text-[#4d5a6d]">Certificate ID</dt>
              <dd className="font-mono text-[#102a2b]">
                {result.certificateID}
              </dd>
            </dl>
          </div>
        ) : (
          <div
            role="alert"
            className="rounded-2xl border border-[#ff9f94] bg-[#fff0ee] p-6"
          >
            <p className="text-[18px] font-semibold text-[#b91c1c]">
              We couldn’t verify this certificate
            </p>
            <p className="mt-2 text-[16px] text-[#4d5a6d]">
              {shownId ? (
                <>
                  No certificate matches{" "}
                  <span className="font-mono">{shownId}</span>.
                </>
              ) : (
                "That ID doesn’t look right."
              )}{" "}
              Check the ID and try again, or contact us if you think this is a
              mistake.
            </p>
          </div>
        )}
        <VerifyForm initial={shownId} />
        <Link href="/contact" className="text-[14px] underline">
          Contact us
        </Link>
      </section>
    </SiteShell>
  );
}
