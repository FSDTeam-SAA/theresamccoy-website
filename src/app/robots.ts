import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Sign-in flows, API routes and one-time newsletter links are not for crawlers. */
const DISALLOWED_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/password-changed",
  "/api/",
  "/newsletter/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS },
    sitemap: siteUrl("/sitemap.xml"),
  };
}
