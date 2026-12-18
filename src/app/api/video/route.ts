import { checkRateLimit, clientIp } from "@/lib/api/rate-limit";
import { apiError, apiOk } from "@/lib/api/respond";
import { fetchTikTokInfo } from "@/lib/api/tikwm";
import { parseTikTokUrl } from "@/lib/validation";
import type { VideoResponse } from "@/types";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * GET /api/video?url=<tiktok-url>
 *
 * Mengambil info video TikTok (judul, thumbnail, preview, opsi media)
 * untuk halaman downloader. Server-side agar tidak membocorkan konfigurasi
 * dan tetap aman dari manipulasi input klien.
 */
export async function GET(request: Request): Promise<Response> {
  const ip = clientIp(request);
  const rate = checkRateLimit(`video:${ip}`);
  if (!rate.allowed) {
    return apiError(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi sebentar lagi.", {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("url") ?? "";
  const url = parseTikTokUrl(raw);
  if (!url) {
    return apiError(400, "invalid_url", "Link TikTok tidak valid. Contoh: https://www.tiktok.com/@user/video/123");
  }

  try {
    const outcome = await fetchTikTokInfo(url);
    const body: VideoResponse = {
      ok: outcome.source.state === "ok" && !!outcome.video,
      url,
      video: outcome.video,
      source: outcome.source,
      ...(outcome.video
        ? {}
        : {
            error: {
              code: "upstream_failed" as const,
              message: outcome.source.message,
            },
          }),
    };
    return apiOk(body as unknown as Record<string, unknown>);
  } catch {
    return apiError(500, "internal", "Terjadi kesalahan saat memproses permintaan.");
  }
}
