import { checkRateLimit, clientIp } from "@/lib/api/rate-limit";
import { apiError, apiOk } from "@/lib/api/respond";
import { fetchTikTokInfo } from "@/lib/api/tikwm";
import { fetchPresetLinks } from "@/lib/api/preset-service";
import { extractPresetUrls, parseTikTokUrl } from "@/lib/validation";
import type { FinderResponse } from "@/types";

export const dynamic = "force-dynamic";
// Pemindaian komentar upstream lambat (>12s terverifikasi) — beri ruang napas.
export const maxDuration = 60;

/**
 * GET /api/finder?url=<tiktok-url>
 *
 * Mencari preset Alight Motion dari sebuah video TikTok.
 * - Validasi & allowlist host (SSRF-safe) sebelum request keluar.
 * - Panggil upstream paralel: info video (tikwm) + layanan preset (nexadev).
 * - Semua link hasil ekstraksi diverifikasi ulang ke allowlist preset.
 * - Kegagalan upstream dipetakan ke status sumber yang jujur.
 */
export async function GET(request: Request): Promise<Response> {
  const ip = clientIp(request);
  const rate = checkRateLimit(`finder:${ip}`);
  if (!rate.allowed) {
    return apiError(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi sebentar lagi.", {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("url") ?? "";
  const url = parseTikTokUrl(raw);
  if (!url) {
    return apiError(400, "invalid_url", "Link TikTok tidak valid. Contoh: https://vt.tiktok.com/xxxx");
  }

  try {
    const [videoOutcome, presetOutcome] = await Promise.all([
      fetchTikTokInfo(url),
      fetchPresetLinks(url),
    ]);

    // Kumpulkan preset dari layanan preset + caption video (pemindaian lokal).
    const presets = [...presetOutcome.presets];
    if (videoOutcome.video?.title) {
      for (const p of extractPresetUrls(videoOutcome.video.title)) {
        if (!presets.includes(p)) presets.push(p);
      }
    }

    const anySourceOk =
      videoOutcome.source.state === "ok" || presetOutcome.source.state === "ok";

    const body: FinderResponse = {
      ok: anySourceOk || presets.length > 0,
      url,
      video: videoOutcome.video,
      presets,
      sources: {
        video: videoOutcome.source,
        preset: presetOutcome.source,
      },
      ...(anySourceOk || presets.length > 0
        ? {}
        : {
            error: {
              code: "upstream_failed" as const,
              message: "Semua layanan pencarian tidak dapat dihubungi. Coba lagi nanti.",
            },
          }),
    };
    return apiOk(body as unknown as Record<string, unknown>);
  } catch {
    return apiError(500, "internal", "Terjadi kesalahan saat memproses permintaan.");
  }
}
