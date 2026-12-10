import Image from "next/image";
import { initials } from "../lib/view-helpers";

/** Where "Invite to Interview" sends visitors: the owner app's candidate page. */
export function inviteHref(bookkeeperId: string) {
  const owner = process.env.NEXT_PUBLIC_OWNER_DASHBOARD_URL?.replace(/\/$/, "");
  return owner ? `${owner}/dashboard/matches/${bookkeeperId}` : "/login";
}

/**
 * Profile photo, or the initials when the bookkeeper has none. Never shows
 * another person's stock photo in place of a missing one.
 */
export function Photo({
  src,
  name,
  sizes,
  priority = false,
}: {
  src?: string;
  name: string;
  sizes: string;
  priority?: boolean;
}) {
  if (!src)
    return (
      <span
        role="img"
        aria-label={`${name} (no photo)`}
        style={{
          display: "grid",
          placeItems: "center",
          width: "100%",
          height: "100%",
          background: "var(--color-brand-100, #d8e4e2)",
          color: "var(--color-brand-900, #063231)",
          fontSize: 48,
          fontWeight: 500,
        }}
      >
        {initials(name)}
      </span>
    );
  return (
    <Image src={src} alt={`${name}`} fill sizes={sizes} priority={priority} />
  );
}
