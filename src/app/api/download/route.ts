import { DOWNLOAD_MAX_BYTES } from "@/lib/constants";
import { isAllowedDownloadHost, parseDownloadUrl } from "@/lib/validation";
import { checkRateLimit, clientIp } from "@/lib/api/rate-limit";
import { apiError } from "@/lib/api/respond";
import type { DownloadMetaResponse } from "@/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_REDIRECTS = 3;

function sanitizeFileName(name: string): string {
  return name.replace(/[^\w.\-]+/g, "_").slice(0, 120) || "persona-am";
}

/**
 * Validasi URL redirect satu per satu (tiap hop wajib lolos allowlist).
 * `redirect: "manual"` agar tidak pernah mengikuti link ke host asing (SSRF).
 */
async function resolveAllowed(initialUrl: string): Promise<
  { ok: true; url: string } | { ok: false; reason: string }
> {
  let current = initialUrl;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const parsed = parseDownloadUrl(current);
    if (!parsed) return { ok: false, reason: "URL unduhan tidak diizinkan." };
    let res: Response;
    try {
      res = await fetch(parsed, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(20_000),
        headers: {
          Accept: "*/*",
          "User-Agent": "PersonaAM/1.0 (+https://github.com/tinotzy/persona-am)",
        },
      });
    } catch (err) {
      if (err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")) {
        return { ok: false, reason: "Sumber unduhan tidak merespons (timeout)." };
      }
      return { ok: false, reason: "Sumber unduhan tidak bisa dihubungi." };
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      void res.body?.cancel().catch(() => undefined);
      if (!loc) return { ok: false, reason: "Redirect unduhan tidak valid." };
      try {
        current = new URL(loc, parsed).toString();
      } catch {
        return { ok: false, reason: "Redirect unduhan tidak valid." };
      }
      continue;
    }

    if (!res.ok) {
      void res.body?.cancel().catch(() => undefined);
      return { ok: false, reason: `Sumber unduhan membalas kode ${res.status}.` };
    }

    // Lolos: kembalikan URL final untuk dibaca (body sudah terbuka).
    return { ok: true, url: parsed };
  }
  return { ok: false, reason: "Terlalu banyak redirect unduhan." };
}

/**
 * GET /api/download?url=<media-url>&type=video|audio[&meta=1]
 *
 * Proxy unduhan dengan allowlist host ketat (tikwm/tiktokcdn), validasi
 * setiap redirect, batas ukuran, dan pembatas laju. `meta=1` mengembalikan
 * info konten tanpa badan (untuk pratinjau/pengujian).
 */
export async function GET(request: Request): Promise<Response> {
  const ip = clientIp(request);
  const rate = checkRateLimit(`dl:${ip}`, 30);
  if (!rate.allowed) {
    return apiError(429, "rate_limited", "Terlalu banyak permintaan unduhan. Coba lagi nanti.", {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") ?? "";
  const metaOnly = searchParams.get("meta") === "1";
  const type = searchParams.get("type") === "audio" ? "audio" : "video";

  const parsed = parseDownloadUrl(rawUrl);
  if (!parsed) {
    return apiError(400, "invalid_url", "URL unduhan tidak diizinkan. Hanya host media resmi.");
  }

  try {
    const resolved = await resolveAllowed(parsed);
    if (!resolved.ok) {
      return apiError(502, "upstream_failed", resolved.reason);
    }

    // Fetch ulang final (body utuh) — URL sudah diverifikasi.
    const res = await fetch(resolved.url, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(45_000),
      headers: {
        Accept: "*/*",
        "User-Agent": "PersonaAM/1.0 (+https://github.com/tinotzy/persona-am)",
      },
    });

    if (!res.ok || !res.body) {
      return apiError(502, "upstream_failed", `Sumber unduhan membalas kode ${res.status}.`);
    }

    const finalUrl = res.url ? new URL(res.url) : null;
    if (finalUrl && !isAllowedDownloadHost(finalUrl.hostname)) {
      void res.body.cancel().catch(() => undefined);
      return apiError(502, "upstream_failed", "URL final tidak diizinkan.");
    }

    const contentType = res.headers.get("content-type") ?? "application/octet-stream";
    const lenHeader = res.headers.get("content-length");
    const contentLength = lenHeader ? Number.parseInt(lenHeader, 10) : null;

    if (contentLength && contentLength > DOWNLOAD_MAX_BYTES) {
      void res.body.cancel().catch(() => undefined);
      return apiError(502, "upstream_failed", "Ukuran file melebihi batas 200 MB.");
    }

    const ext = contentType.includes("mpeg") || contentType.includes("audio") ? "mp3" : "mp4";
    const fileName = sanitizeFileName(`persona-am-${type}-${Date.now()}.${ext}`);

    if (metaOnly) {
      void res.body.cancel().catch(() => undefined);
      const body: DownloadMetaResponse = {
        ok: true,
        contentType,
        contentLength,
        fileName,
      };
      return Response.json(body, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    const headers = new Headers({
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    // Catatan: Content-Length TIDAK di-set manual — platform (Vercel) dapat
    // mengompresi respons sehingga panjang badan berbeda; biarkan transfer
    // encoding yang menghitung.

    return new Response(res.body, { status: 200, headers });
  } catch {
    return apiError(500, "internal", "Gagal memproses unduhan.");
  }
}
