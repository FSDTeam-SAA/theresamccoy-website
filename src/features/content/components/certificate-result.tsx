import type { CertificateCheck, CertificateStatus } from "../server";

type Genuine = Extract<CertificateCheck, { valid: true }>;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

/** The API's `status`, falling back to the expiry date for older responses. */
export function certificateStatus(result: Genuine): CertificateStatus {
  if (result.status) return result.status;
  if (result.expiresAt && new Date(result.expiresAt).getTime() < Date.now())
    return "expired";
  return "valid";
}

/**
 * Result of a public certificate lookup. A genuine but expired credential is
 * amber, never the red "not found" state and never the fully green "valid" one.
 */
export function CertificateResult({
  result,
  shownId,
}: {
  result: CertificateCheck;
  shownId: string;
}) {
  if (!result.valid)
    return (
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
    );

  const status = certificateStatus(result);
  const expires = result.expiresAt ? formatDate(result.expiresAt) : null;
  const isTrack = result.kind === "track";
  const heading =
    status === "expired"
      ? `Expired on ${expires ?? "an earlier date"}`
      : status === "expiring"
        ? `Valid, expires ${expires ?? "soon"}`
        : "Valid";
  const detail =
    status === "expired"
      ? "This credential was genuine but is no longer current."
      : status === "valid"
        ? expires
          ? `Valid until ${expires}`
          : "Does not expire"
        : "This certificate is genuine and will need renewing soon.";
  const tone =
    status === "expired"
      ? {
          box: "border-[#f0c36d] bg-[#fff7e6]",
          title: "text-[#8a5a00]",
          mark: "⚠",
        }
      : status === "expiring"
        ? {
            box: "border-[#a0ce97] bg-[#effff1]",
            title: "text-[#00832c]",
            mark: "✓",
          }
        : {
            box: "border-[#a0ce97] bg-[#effff1]",
            title: "text-[#00832c]",
            mark: "✓",
          };

  return (
    <div
      role="status"
      data-status={status}
      className={`rounded-2xl border p-6 ${tone.box}`}
    >
      <p className={`text-[18px] font-semibold ${tone.title}`}>
        <span aria-hidden="true">{tone.mark} </span>
        {heading}
      </p>
      <p className="mt-1 text-[16px] text-[#4d5a6d]">{detail}</p>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[16px]">
        <dt className="text-[#4d5a6d]">Type</dt>
        <dd className="text-[#102a2b]">
          {isTrack ? "Specialization track credential" : "Course certificate"}
        </dd>
        <dt className="text-[#4d5a6d]">Awarded to</dt>
        <dd className="font-medium text-[#102a2b]">
          {result.holderName || "—"}
        </dd>
        <dt className="text-[#4d5a6d]">{isTrack ? "Track" : "Course"}</dt>
        <dd className="text-[#102a2b]">{result.courseName ?? result.title}</dd>
        {result.instructor ? (
          <>
            <dt className="text-[#4d5a6d]">Instructor</dt>
            <dd className="text-[#102a2b]">{result.instructor}</dd>
          </>
        ) : null}
        <dt className="text-[#4d5a6d]">Issued</dt>
        <dd className="text-[#102a2b]">{formatDate(result.issueDate)}</dd>
        <dt className="text-[#4d5a6d]">
          {status === "expired" ? "Expired" : "Expires"}
        </dt>
        <dd className="text-[#102a2b]">{expires ?? "Never"}</dd>
        <dt className="text-[#4d5a6d]">Certificate ID</dt>
        <dd className="font-mono text-[#102a2b]">{result.certificateID}</dd>
      </dl>
    </div>
  );
}
