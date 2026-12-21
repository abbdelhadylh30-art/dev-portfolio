import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Non-canonical host redirects → abdelhadygabriel.me (the apex):
 *
 *   • abdelhady-gabriel.vercel.app — the project's old *.vercel.app URL.
 *     Google still has legacy URLs indexed, so every one must permanently
 *     redirect (308) to the same path + query on the canonical host.
 *   • www.abdelhadygabriel.me — the Vercel domain config already serves a
 *     308 www → apex at the edge (verified 2026-12-20), but enforcing it
 *     here too keeps code and platform config in agreement: if the domain
 *     setting ever drifts again (it did once — the app was emitting www
 *     canonicals while the edge redirected www → apex), requests still
 *     land on the host the canonical tags point at.
 *
 * Why a middleware instead of next.config redirects: Next.js redirect
 * rules cannot match on the request host; middleware can.
 *
 * Safety:
 *  - Runs only when the exact legacy/www hosts are requested. Preview
 *    deployments (abdelhady-gabriel-<hash>.vercel.app), localhost and
 *    the apex itself are untouched.
 *  - 308 = Permanent Redirect, method- and body-preserving; Googlebot
 *    treats it exactly like a 301 and transfers ranking signals.
 */

const REDIRECT_HOSTS = new Set([
  "abdelhady-gabriel.vercel.app",
  "www.abdelhadygabriel.me",
]);
const CANONICAL_HOST = "abdelhadygabriel.me";

export function middleware(request: NextRequest) {
  // Vercel fronts the app with a proxy: the real requested host lives in
  // x-forwarded-host (host is the internal edge address).
  const forwarded = request.headers.get("x-forwarded-host");
  const host = (forwarded ?? request.headers.get("host") ?? "")
    .split(",")[0]
    .trim()
    .split(":")[0]
    .toLowerCase();

  if (!REDIRECT_HOSTS.has(host)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.host = CANONICAL_HOST;
  url.port = "";

  return NextResponse.redirect(url, 308);
}

export const config = {
  /** Match every path — documents, /api routes, feeds, images. */
  matcher: ["/((?!_next/static|_next/image).*)"],
};
