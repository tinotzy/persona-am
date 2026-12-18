import {
  DOWNLOAD_HOST_SUFFIXES,
  PRESET_EXACT_HOSTS,
  PRESET_HOST_PATTERN,
  TIKTOK_HOST_PATTERN,
} from "@/lib/constants";

/**
 * Ambil URL pertama dari teks bebas (mis. hasil tempel clipboard).
 * Mengembalikan null bila tidak ada URL valid.
 */
export function extractFirstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/\S+/);
  if (!match) return null;
  return match[0] ?? null;
}

/**
 * Validasi & normalisasi URL TikTok (SSRF-safe).
 *
 * Aturan:
 * - hanya http/https
 * - tanpa kredensial (user:pass@)
 * - tanpa port non-standar
 * - hostname harus `tiktok.com` atau subdomainnya (anchor regex mencegah
 *   `tiktok.com.evil.io`)
 *
 * Mengembalikan URL ternormalisasi atau null.
 */
export function parseTikTokUrl(input: string): string | null {
  const candidate = extractFirstUrl(input.trim());
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    if (url.port && url.port !== "80" && url.port !== "443") return null;
    if (!TIKTOK_HOST_PATTERN.test(url.hostname)) return null;
    // Normalisasi ke https + buang hash.
    url.protocol = "https:";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

/** Apakah string merupakan URL host persis atau subdomain dari salah satu suffix. */
function hostMatchesSuffix(hostname: string, suffix: string): boolean {
  return hostname === suffix || hostname.endsWith("." + suffix);
}

/**
 * Validasi link preset Alight Motion — hanya host yang diizinkan, hanya https.
 * Referensi mengizinkan: alightcreative.com, alight.link, drive.google.com.
 */
export function isPresetUrl(href: string): boolean {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (PRESET_HOST_PATTERN.test(host)) return true;
    if ((PRESET_EXACT_HOSTS as readonly string[]).includes(host)) return true;
    return false;
  } catch {
    return false;
  }
}

/**
 * Ekstrak link preset dari teks apa pun (caption, HTML, JSON, komentar).
 * Menangani escape JSON (`\/`, `\u0026`) seperti file referensi,
 * lalu memverifikasi setiap kandidat ke allowlist host.
 */
export function extractPresetUrls(text: string): string[] {
  if (!text) return [];
  const unescaped = text
    .replace(/\\\//g, "/")
    .replace(/\\u0026/gi, "&")
    .replace(/\\u002f/gi, "/")
    .replace(/&amp;/g, "&");

  const candidates =
    unescaped.match(/https:\/\/[^\s"'\\<>()\[\]{}]+/g) ?? [];

  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of candidates) {
    // Buang tanda baca ekor yang sering menempel.
    const cleaned = raw.replace(/[.,;:!?"'`]+$/g, "");
    if (!isPresetUrl(cleaned)) continue;
    if (seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
  }
  return out;
}

/**
 * Validasi URL unduhan (proxy). Hanya https ke host media yang diizinkan
 * (suffix list ketat) — mencegah SSRF ke sembarang host.
 */
export function parseDownloadUrl(input: string): string | null {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    const allowed = DOWNLOAD_HOST_SUFFIXES.some((s) => hostMatchesSuffix(host, s));
    if (!allowed) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Apakah hostname termasuk allowlist host unduhan (untuk cek setiap hop redirect). */
export function isAllowedDownloadHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return DOWNLOAD_HOST_SUFFIXES.some((s) => hostMatchesSuffix(host, s));
}
