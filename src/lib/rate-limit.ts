/**
 * Tiny in-memory sliding-window rate limiter, keyed by IP (or scope+IP).
 *
 * Defaults: 3 submissions per IP per 60s (the contact-form bucket). Pass an
 * `opts.scope` + `opts.max` + `opts.windowMs` to use a separate bucket —
 * e.g. the analytics events endpoint uses `scope: "events"`, `max: 30`,
 * and the admin login route uses `scope: "admin-login"`, `max: 5`/10 min.
 *
 * PRODUCTION CAVEAT (audit follow-up): state lives in process memory, so
 * limits hold per server instance. That is fully effective for
 * single-process deployments (self-hosted Node, one Vercel function
 * instance at a time under light traffic) but is NOT a shared limit across
 * concurrent serverless instances. For a hard multi-instance guarantee,
 * swap the Map for Redis (e.g. Upstash) or an edge rate-limit provider —
 * the call sites only depend on `rateLimit()`'s signature. Until then,
 * treat this as defence-in-depth alongside the form honeypot, the closed
 * analytics event enum, and the platform's own DDoS/WAF layer.
 *
 * Raw IPs exist only inside this module's ephemeral buckets — they are
 * never written to the database (see src/lib/ip-privacy.ts).
 */

const DEFAULT_LIMIT = 3;
const DEFAULT_WINDOW_MS = 60_000;
const MAX_IPS_TRACKED = 10_000;

type RateLimitConfig = {
  /** Override the per-IP request count allowed in the window. */
  max?: number;
  /** Override the sliding window length (ms). */
  windowMs?: number;
  /** Separate bucket namespace — different scopes get independent maps. */
  scope?: string;
};

/** Map of `scope` -> `ip -> timestamps`. */
const buckets = new Map<string, Map<string, number[]>>();
const DEFAULT_SCOPE = "contact";

type RateLimitResult = { ok: true } | { ok: false; retryAfter: number };

function getBucket(scope: string): Map<string, number[]> {
  let m = buckets.get(scope);
  if (!m) {
    m = new Map();
    buckets.set(scope, m);
  }
  return m;
}

/** Drop every entry older than the window, and with it empty keys. */
function pruneExpired(
  hits: Map<string, number[]>,
  now: number,
  windowMs: number
): void {
  for (const [key, arr] of hits) {
    const live = arr.filter((t) => now - t < windowMs);
    if (live.length === 0) hits.delete(key);
    else hits.set(key, live);
  }
}

export function rateLimit(
  ip: string,
  opts: RateLimitConfig = {}
): RateLimitResult {
  const now = Date.now();
  const limit = opts.max ?? DEFAULT_LIMIT;
  const windowMs = opts.windowMs ?? DEFAULT_WINDOW_MS;
  const scope = opts.scope ?? DEFAULT_SCOPE;

  const hits = getBucket(scope);

  // Bound the map size so spoofed-IP floods can't grow it without limit.
  // Evict expired entries first; if still over cap, drop the least-recently
  // active keys. (Never `clear()` everything — that would let a flood of
  // spoofed requests reset honest visitors' counters.)
  if (hits.size > MAX_IPS_TRACKED) {
    pruneExpired(hits, now, windowMs);
    if (hits.size > MAX_IPS_TRACKED) {
      const byOldest = [...hits.entries()]
        .map(([key, arr]) => ({ key, oldest: Math.min(...arr) }))
        .sort((a, b) => a.oldest - b.oldest)
        .slice(0, hits.size - MAX_IPS_TRACKED);
      for (const { key } of byOldest) hits.delete(key);
    }
  }

  const arr = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);

  if (arr.length >= limit) {
    const oldest = Math.min(...arr);
    const retryAfter = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    hits.set(ip, arr);
    return { ok: false, retryAfter };
  }

  arr.push(now);
  hits.set(ip, arr);
  return { ok: true };
}

/** Best-effort client IP extraction from common proxy headers. */
export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}
