/**
 * Remote hosts `next/image` may optimise. Keep in sync with
 * `images.remotePatterns` in `next.config.ts`: an image from any other host
 * makes `next/image` throw, so callers check here and skip unknown hosts.
 */
const STATIC_HOSTS = [
  "img.freepik.com",
  "res.cloudinary.com",
  "api.dicebear.com",
];

function mediaOrigin(): URL | null {
  const raw = process.env.NEXT_PUBLIC_MEDIA_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** True when `raw` is an absolute image URL `next/image` is configured to load. */
export function isAllowedImageUrl(raw?: string | null): raw is string {
  if (!raw) return false;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.username || url.password) return false;
  if (url.protocol === "https:" && STATIC_HOSTS.includes(url.hostname))
    return true;
  const media = mediaOrigin();
  return Boolean(
    media &&
    url.protocol === media.protocol &&
    url.hostname === media.hostname &&
    url.port === media.port,
  );
}
