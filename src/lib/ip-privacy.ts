/**
 * IP privacy helpers.
 *
 * Raw visitor IPs are used ONLY for in-memory rate limiting (see
 * `src/lib/rate-limit.ts`) and are never persisted. Anything written to
 * the database goes through `hashIp()` first:
 *
 *  - HMAC-SHA256 instead of plain SHA-256, so the hash cannot be
 *    reversed with a precomputed IP→hash rainbow table (the IPv4 space
 *    is small enough to precompute for unsalted hashes).
 *  - The HMAC key is `IP_HASH_SALT` when provisioned (per-deployment
 *    secret) and otherwise falls back to a repo constant. The fallback
 *    still blocks generic rainbow tables; set the env var for stronger,
 *    deployment-unique hashing.
 *  - Truncated to 64 bits: enough to correlate repeat abuse in the
 *    analytics table, far less data than a full IP or full digest.
 *
 * Key rotation invalidates previously stored hashes — acceptable, the
 * field is best-effort abuse triage, not a durable identifier.
 */

const FALLBACK_SALT = "portfolio-ip-hash-v1";

/** HMAC-SHA256 hex digest of `value` keyed by the deployment salt. */
async function hmacHex(value: string): Promise<string> {
  const secret = process.env.IP_HASH_SALT || FALLBACK_SALT;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Returns the privacy-preserving form of a client IP for storage:
 * a 16-char HMAC-SHA256 hex prefix. Never store the raw IP instead.
 */
export async function hashIp(ip: string): Promise<string> {
  if (!ip || ip === "unknown") return "";
  return (await hmacHex(ip)).slice(0, 16);
}
