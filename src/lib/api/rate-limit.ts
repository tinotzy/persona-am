import { rateLimitPerMin } from "@/lib/constants";

/**
 * Rate limiter sliding-window sederhana, in-memory, per IP.
 *
 * Catatan: pada serverless (Vercel) ini berjalan per instance sehingga
 * bersifat best-effort — tetap efektif menahan lonjakan dari satu klien.
 */

interface Bucket {
  hits: number[];
}

const globalStore = globalThis as unknown as {
  __personaRateBuckets?: Map<string, Bucket>;
};

const buckets: Map<string, Bucket> =
  globalStore.__personaRateBuckets ?? new Map<string, Bucket>();
globalStore.__personaRateBuckets = buckets;

const WINDOW_MS = 60_000;
const MAX_BUCKETS = 5_000;

export interface RateDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function checkRateLimit(key: string, limit = rateLimitPerMin()): RateDecision {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= MAX_BUCKETS) {
      // Bersihkan bucket kosong agar memori tetap terkendali.
      for (const [k, b] of buckets) {
        if (b.hits.every((t) => now - t >= WINDOW_MS)) buckets.delete(k);
      }
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
    }
    bucket = { hits: [] };
    buckets.set(key, bucket);
  }

  bucket.hits = bucket.hits.filter((t) => now - t < WINDOW_MS);

  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  bucket.hits.push(now);
  return { allowed: true, remaining: limit - bucket.hits.length, retryAfterSec: 0 };
}

/** Ekstrak IP terbaik dari header (Vercel/x-forwarded). */
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}
