/**
 * Admin auth for the portfolio inbox / dashboard.
 *
 * Flow (HttpOnly cookie — replaces the old localStorage bearer token):
 *   1. The dashboard POSTs the raw token ONCE to /api/admin/session.
 *   2. That route compares it against `PORTFOLIO_ADMIN_TOKEN` in constant
 *      time and, on match, sets a session cookie:
 *      `portfolio_admin_session=v1.<issuedAt>.<hmac>` — HttpOnly (invisible
 *      to JS, so XSS cannot exfiltrate it), Secure on https, SameSite=Strict
 *      (browsers refuse to send it on cross-site requests → no CSRF).
 *   3. Every admin API accepts that cookie instead of an Authorization
 *      header. The raw token is never stored client-side.
 *
 * Sessions are stateless: the cookie value is an HMAC-SHA256 over the
 * issued-at timestamp, keyed by the admin token. Any serverless instance
 * can verify it with no shared store, and it expires after
 * SESSION_MAX_AGE_S. Rotating PORTFOLIO_ADMIN_TOKEN invalidates every
 * outstanding session immediately.
 *
 * `Authorization: Bearer <token>` is still honoured so existing scripts /
 * curl workflows keep working, but the dashboard no longer uses it.
 *
 * Fail-closed — if the env var is missing, admin access is disabled
 * everywhere. This repo is public, so a built-in default token would be a
 * publicly known key to the whole admin surface.
 */

import crypto from "node:crypto";

export function getAdminToken(): string | undefined {
  return process.env.PORTFOLIO_ADMIN_TOKEN;
}

const SESSION_COOKIE = "portfolio_admin_session";
const SESSION_MAX_AGE_S = 12 * 60 * 60; // 12h

function hmacHex(value: string): string {
  return crypto
    .createHmac("sha256", getAdminToken() ?? "")
    .update(value)
    .digest("hex");
}

/** Constant-time string comparison; false when lengths differ. */
function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/** Session cookie value for a login happening now: `v1.<iat>.<hmac(iat)>`. */
export function createSessionValue(): string {
  const iat = Math.floor(Date.now() / 1000);
  return `v1.${iat}.${hmacHex(`portfolio-admin-session:v1:${iat}`)}`;
}

/** True if `value` is a well-formed, unexpired session cookie value. */
export function isSessionValueValid(
  value: string | undefined
): boolean {
  if (!getAdminToken()) return false; // no token provisioned → locked
  const m = (value ?? "").match(/^v1\.(\d+)\.([0-9a-f]{64})$/);
  if (!m) return false;
  const expected = hmacHex(`portfolio-admin-session:v1:${m[1]}`);
  if (!timingSafeEqualStr(m[2], expected)) return false;
  const ageS = Math.floor(Date.now() / 1000) - Number(m[1]);
  return ageS >= -60 && ageS <= SESSION_MAX_AGE_S;
}

function readCookie(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

/**
 * Returns true if the request is authenticated as admin: via the HttpOnly
 * session cookie (set by POST /api/admin/session) or the legacy
 * `Authorization: Bearer <token>` header.
 */
export function isAdminAuthorized(request: Request): boolean {
  if (isSessionValueValid(readCookie(request, SESSION_COOKIE))) return true;
  const expected = getAdminToken();
  if (!expected) return false; // no token provisioned → locked
  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  // Constant-time-ish compare — not strictly required for a personal site,
  // but a free correctness hedge.
  return timingSafeEqualStr(match[1].trim(), expected);
}

/** Set-Cookie header value that starts an admin session. `Secure` is added
 *  only when the request arrived over https (so `next dev` on http keeps
 *  working; localhost Secure cookies are inconsistent across browsers). */
export function sessionSetCookie(request: Request): string {
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    new URL(request.url).protocol.replace(":", "");
  return [
    `${SESSION_COOKIE}=${encodeURIComponent(createSessionValue())}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${SESSION_MAX_AGE_S}`,
    ...(proto === "https" ? ["Secure"] : []),
  ].join("; ");
}

/** Set-Cookie header value that expires the admin session. */
export function sessionClearCookie(): string {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ].join("; ");
}

/**
 * HTTP headers that mark a response as non-indexable by search engines.
 * Belt-and-suspenders on top of `robots.txt` — the robots.txt file is a
 * "polite request" that crawlers can ignore, while the `X-Robots-Tag`
 * header is a real HTTP header that well-behaved crawlers respect even
 * when they reach the URL via a direct link.
 *
 * Use this on every admin-only API response so the admin endpoints stay
 * out of search engines regardless of how they're reached.
 */
export const NOINDEX_HEADERS: HeadersInit = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
};
