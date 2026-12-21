/**
 * The single source of truth for the site's canonical public URL.
 *
 * The production domain is the apex abdelhadygabriel.me. Measured
 * 2026-12-20 at the Vercel edge: www.abdelhadygabriel.me serves a 308
 * redirect TO the apex (x-vercel-id confirmed), i.e. the platform's
 * domain config treats the apex as primary — the opposite of what this
 * file assumed before. Every absolute URL the site emits — canonical
 * tags, og:url, sitemap.xml, robots.txt, JSON-LD @ids and the Atom
 * feed — must resolve to the host that actually serves 200s, so
 * crawlers consolidate ranking signals on one host and visitors from
 * www links don't pay an extra redirect round-trip.
 *
 * Precedence:
 *  1. NEXT_PUBLIC_SITE_URL env var (override for local dev / previews),
 *     normalized: the production project still carries the stale value
 *     https://www.abdelhadygabriel.me, which is rewritten to the apex
 *     below so every emitter stays canonical regardless of the env var
 *     (the env var can be retired from the Vercel dashboard later)
 *  2. https://abdelhadygabriel.me (production default)
 *
 * The middleware (src/middleware.ts) 308-redirects the two non-canonical
 * hosts — www and the legacy abdelhady-gabriel.vercel.app — to the
 * apex, keeping code and platform config in agreement.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://abdelhadygabriel.me")
  .replace(/\/+$/, "")
  .replace(/^https:\/\/www\.abdelhadygabriel\.me$/, "https://abdelhadygabriel.me");
