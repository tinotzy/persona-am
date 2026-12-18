import { PRESET_SERVICE_API, upstreamTimeoutMs } from "@/lib/constants";
import { fetchText } from "@/lib/api/fetch";
import { extractPresetUrls, isPresetUrl } from "@/lib/validation";
import type { SourceStatus } from "@/types";

export interface PresetOutcome {
  presets: string[];
  source: SourceStatus;
}

/**
 * Timeout khusus layanan preset: pemindaian komentar butuh lebih lama
 * daripada info video (diverifikasi live: 246 komentar + 74 balasan).
 * Dioverride lewat PRESET_TIMEOUT_MS (maks 45s, tetap di bawah maxDuration).
 */
function presetTimeoutMs(): number {
  const raw = process.env.PRESET_TIMEOUT_MS;
  if (raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 5000 && n <= 45_000) return n;
  }
  return Math.min(30_000, Math.max(upstreamTimeoutMs(), 30_000));
}

/** Bentuk respons JSON nexadev /api/ampreset (diverifikasi live 2026-12). */
interface AmpresetRaw {
  ok?: boolean;
  presets?: Array<{ url?: string; detail?: string; type?: string; source?: string }>;
  scanned?: { comments?: number; replies?: number };
  video?: { description?: string };
}

function fromJson(raw: AmpresetRaw): { urls: string[]; scanned: string } {
  const urls: string[] = [];
  for (const p of raw.presets ?? []) {
    for (const candidate of [p?.url, p?.detail]) {
      if (candidate && isPresetUrl(candidate) && !urls.includes(candidate)) {
        urls.push(candidate);
      }
    }
  }
  // Caption video ikut dipindai sebagai lapisan kedua.
  if (raw.video?.description) {
    for (const u of extractPresetUrls(raw.video.description)) {
      if (!urls.includes(u)) urls.push(u);
    }
  }
  const scanned =
    raw.scanned && typeof raw.scanned.comments === "number"
      ? `, ${raw.scanned.comments} komentar dipindai`
      : "";
  return { urls, scanned };
}

/**
 * Adapter layanan pencari preset (nexadev /api/ampreset) — terisolasi.
 *
 * Status audit (2026-12-18): endpoint HIDUP tetapi lambat (scraping komentar,
 * >12 detik). Kegagalan apa pun dipetakan ke status jujur — tidak pernah
 * menghasilkan hasil palsu. Respons bisa berupa JSON terstruktur, teks, atau
 * HTML; semua jalur diverifikasi ulang ke allowlist host preset.
 */
export async function fetchPresetLinks(tiktokUrl: string): Promise<PresetOutcome> {
  const target = `${PRESET_SERVICE_API}?url=${encodeURIComponent(tiktokUrl)}`;
  const res = await fetchText(target, presetTimeoutMs(), {
    headers: { Accept: "application/json, text/plain, */*" },
  });

  if (!res.ok || typeof res.text !== "string") {
    if (res.failure === "timeout") {
      return {
        presets: [],
        source: {
          state: "timeout",
          message: "Layanan pencari preset lambat merespons (timeout). Coba lagi beberapa saat.",
        },
      };
    }
    if (res.failure === "http" && res.status === 404) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: "Layanan pencari preset tidak tersedia saat ini (endpoint 404).",
        },
      };
    }
    if (res.failure === "http" && res.status && res.status >= 500) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: `Layanan pencari preset sedang bermasalah (server ${res.status}).`,
        },
      };
    }
    if (res.failure === "http" && res.status === 429) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: "Layanan pencari preset sedang membatasi permintaan (429).",
        },
      };
    }
    return {
      presets: [],
      source: { state: "error", message: "Layanan pencari preset tidak bisa dihubungi." },
    };
  }

  // Jalur 1: JSON terstruktur (kaya info).
  let urls: string[] | null = null;
  let scanned = "";
  try {
    const parsed = JSON.parse(res.text) as AmpresetRaw;
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.presets)) {
      const fromJsonResult = fromJson(parsed);
      urls = fromJsonResult.urls;
      scanned = fromJsonResult.scanned;
    }
  } catch {
    /* bukan JSON — lanjut ke ekstraksi teks */
  }

  // Jalur 2: ekstraksi teks mentah (HTML/plain text).
  if (urls === null) {
    urls = extractPresetUrls(res.text);
  }

  return {
    presets: urls,
    source: {
      state: "ok",
      message: urls.length
        ? `Layanan preset merespons (${urls.length} link ditemukan${scanned}).`
        : `Layanan preset merespons, tidak ada link preset terdeteksi${scanned}.`,
    },
  };
}
