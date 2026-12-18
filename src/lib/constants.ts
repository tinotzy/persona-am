/** Konstanta identitas & konfigurasi Persona AM. */

export const APP_NAME = "Persona AM";
export const APP_VERSION = "1.0.0";
export const DEVELOPER = "TinoXD";
export const REPO_URL = "https://github.com/tinotzy/persona-am";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.alightcreative.motion";

export const DISCLAIMER =
  "Persona AM adalah proyek independen dan tidak berafiliasi dengan Alight Motion (Alight Creative) maupun TikTok.";

/* ------------------------------------------------------------------ */
/* Storage keys (namespaced & versioned)                               */
/* ------------------------------------------------------------------ */

export const STORAGE_KEYS = {
  settings: "personaam:v1:settings",
  history: "personaam:v1:history",
  library: "personaam:v1:library",
  page: "personaam:v1:page",
} as const;

/* ------------------------------------------------------------------ */
/* Validasi                                                            */
/* ------------------------------------------------------------------ */

/** Host yang diizinkan sebagai sumber link video TikTok. */
export const TIKTOK_HOST_PATTERN = /(^|\.)tiktok\.com$/;

/**
 * Host yang diizinkan sebagai link preset Alight Motion.
 * Sesuai validasi file referensi, ditambah subdomain `alight.link`.
 */
export const PRESET_HOST_PATTERN = /(^|\.)alightcreative\.com$|(^|\.)alight\.link$/;

/** Host persis yang diizinkan untuk link preset pihak ketiga (Google Drive). */
export const PRESET_EXACT_HOSTS = ["drive.google.com"] as const;

/**
 * Host yang diizinkan untuk proxy unduhan (media upstream TikTok/tikwm).
 * Suffix cocok dengan batas domain — bukan pola lebar.
 */
export const DOWNLOAD_HOST_SUFFIXES = [
  "tikwm.com",
  "tiktokcdn.com",
  "tiktokcdn-us.com",
  "tiktokcdn-ipv4.com",
  "ttcdn-us.com",
] as const;

/* ------------------------------------------------------------------ */
/* Upstream                                                            */
/* ------------------------------------------------------------------ */

export const TIKWM_API = "https://www.tikwm.com/api/";
export const PRESET_SERVICE_API = "https://api.nexadev.my.id/api/ampreset";

/** Timeout upstream (ms), bisa dioverride lewat env. */
export function upstreamTimeoutMs(): number {
  const raw = process.env.UPSTREAM_TIMEOUT_MS;
  if (raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 3000 && n <= 30000) return n;
  }
  return 12_000;
}

/** Batas request per menit per IP untuk API routes (best-effort, in-memory). */
export function rateLimitPerMin(): number {
  const raw = process.env.RATE_LIMIT_PER_MIN;
  if (raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 120) return n;
  }
  return 15;
}

/** Batas ukuran file unduhan yang diteruskan proxy (200 MB). */
export const DOWNLOAD_MAX_BYTES = 200 * 1024 * 1024;

/** Batas jumlah entri riwayat ketika pembatasan aktif (favorit bebas). */
export const HISTORY_LIMIT = 20;

/** Batas jumlah item library. */
export const LIBRARY_LIMIT = 200;
