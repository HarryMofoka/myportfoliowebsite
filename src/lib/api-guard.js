/**
 * Shared API security guards: per-IP sliding-window rate limiting and same-origin checks.
 */

const rateBuckets = new Map();

export function getClientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(req, { key = "default", limit = 20, windowMs = 60_000 } = {}) {
  const ip = getClientIp(req);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(bucketKey, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function verifySameOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const host = req.headers.get("host");
    if (host && originUrl.host === host) {
      return true;
    }
    const configuredSiteUrl = process.env.SITE_URL;
    if (configuredSiteUrl) {
      const siteHost = new URL(configuredSiteUrl).host;
      if (originUrl.host === siteHost) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function resetRateLimitsForTests() {
  rateBuckets.clear();
}
