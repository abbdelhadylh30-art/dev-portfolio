import { NextResponse } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getAdminToken,
  isAdminAuthorized,
  sessionSetCookie,
  sessionClearCookie,
  NOINDEX_HEADERS,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/admin/session
 *
 * Exchanges the raw admin token for an HttpOnly session cookie. The token
 * travels once over the wire here (over https in prod) and is never stored
 * client-side afterwards — the dashboard reads nothing from localStorage.
 *
 * Rate-limited at 5 attempts / 10 min per IP to blunt brute-forcing; the
 * comparison against `PORTFOLIO_ADMIN_TOKEN` is constant-time.
 */
export async function POST(request: Request) {
  const rl = rateLimit(getClientIp(request), {
    max: 5,
    windowMs: 10 * 60_000,
    scope: "admin-login",
  });
  if (!rl.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many attempts. Try again in ${rl.retryAfter}s.`,
      },
      {
        status: 429,
        headers: {
          ...NOINDEX_HEADERS,
          "Retry-After": String(rl.retryAfter),
        },
      }
    );
  }

  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400, headers: NOINDEX_HEADERS }
    );
  }

  const expected = getAdminToken();
  if (!expected) {
    // Fail closed: no token provisioned → admin surface is disabled.
    return NextResponse.json(
      { ok: false, error: "Admin access is not configured." },
      { status: 403, headers: NOINDEX_HEADERS }
    );
  }

  const got = typeof body.token === "string" ? body.token.trim() : "";
  // Constant-time compare — no early exit on the first mismatching byte.
  let diff = got.length ^ expected.length;
  for (let i = 0; i < Math.max(got.length, expected.length); i++) {
    diff |= (got.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }

  if (diff !== 0) {
    return NextResponse.json(
      { ok: false, error: "Invalid token." },
      { status: 401, headers: NOINDEX_HEADERS }
    );
  }

  return NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: { ...NOINDEX_HEADERS, "Set-Cookie": sessionSetCookie(request) },
    }
  );
}

/**
 * GET /api/admin/session — lightweight probe the dashboard uses on open to
 * decide between the login form and the content (no side effects).
 */
export async function GET(request: Request) {
  return NextResponse.json(
    { ok: true, authed: isAdminAuthorized(request) },
    { headers: NOINDEX_HEADERS }
  );
}

/** DELETE /api/admin/session — logout: expire the cookie. */
export async function DELETE() {
  return NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: { ...NOINDEX_HEADERS, "Set-Cookie": sessionClearCookie() },
    }
  );
}
