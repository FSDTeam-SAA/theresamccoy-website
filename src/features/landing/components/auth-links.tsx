"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { getDashboardUrl } from "@/lib/dashboard-url";

/**
 * "Sign In" for guests; "Dashboard" + "Sign Out" for signed-in users.
 * The dashboard link goes to the app serving the user's role. While the
 * session loads the guest link is shown, matching the server render.
 */
export function AuthLinks({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const { data: session, status } = useSession();
  if (status !== "authenticated" || session?.error) {
    return (
      <Link
        className={className}
        href="/login"
        prefetch={false}
        onClick={onNavigate}
      >
        Sign In
      </Link>
    );
  }
  const dashboard = getDashboardUrl(session.user.role);
  return (
    <>
      {dashboard ? (
        <a className={className} href={dashboard} onClick={onNavigate}>
          Dashboard
        </a>
      ) : null}
      <button
        type="button"
        className={className}
        onClick={() => {
          onNavigate?.();
          void signOut({ callbackUrl: "/" });
        }}
      >
        Sign Out
      </button>
    </>
  );
}
