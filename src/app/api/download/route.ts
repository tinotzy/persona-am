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
 * Validasi URL redirect satu per satu (tiap hop wajib lolos allowlist),
 * lalu kembalikan Response 200 pertama TANPA konsumsi body — dipakai
 * langsung oleh pemanggil (satu fetch saja, tanpa request ganda).
 * `redirect: "manual"` agar tidak pernah mengikuti link ke host asing (SSRF).
 */
async function fetchWithAllowedRedirects(initialUrl: string): Promise<
  { ok: true; res: Response; finalHost: string } | { ok: false; reason: string }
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
        signal: AbortSignal.timeout(25_000),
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

    let host = "";
    try {
      host = new URL(parsed).hostname;
    } catch {
      host = "";
    }
    if (!isAllowedDownloadHost(host)) {
      void res.body?.cancel().catch(() => undefined);
      return { ok: false, reason: "Host sumber tidak diizinkan." };
    }
    // Lolos: body belum dibaca — serahkan ke pemanggil.
    return { ok: true, res, finalHost: host };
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

  let step = "validate";
  try {
    step = "fetch-upstream";
    const upstream = await fetchWithAllowedRedirects(parsed);
    if (!upstream.ok) {
      return apiError(502, "upstream_failed", upstream.reason);
    }
    const res = upstream.res;

    step = "inspect";
    if (!res.body) {
      return apiError(502, "upstream_failed", "Sumber unduhan tidak menyediakan badan berkas.");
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
      step = "meta";
      void res.body.cancel().catch(() => undefined);
      const body: DownloadMetaResponse = {
        ok: true,
        contentType,
        contentLength,
        fileName,
      };
      return Response.json(body, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    step = "stream";
    const headers = new Headers({
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });

    // DIAGNOSTIK: &diag=stub → stream kecil dengan header yang sama persis
    // (memisahkan masalah header vs badan upstream).
    if (searchParams.get("diag") === "stub") {
      const payload = new TextEncoder().encode("STUB_STREAM_OK").buffer;
      const stubStream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(payload));
          controller.close();
        },
      });
      return new Response(stubStream, { status: 200, headers });
    }

    // DIAGNOSTIK: &diag=stubtext → stream teks polos (menguji pipeline
    // streaming tanpa konten biner).
    if (searchParams.get("diag") === "stubtext") {
      const payload = new TextEncoder().encode("STREAM_TEXT_OK_200").buffer;
      const stubStream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(payload));
          controller.close();
        },
      });
      const textHeaders = new Headers({
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      });
      return new Response(stubStream, { status: 200, headers: textHeaders });
    }

    // Catatan: Content-Length TIDAK di-set manual — platform (Vercel) dapat
    // mengompresi respons sehingga panjang badan berbeda; biarkan transfer
    // encoding yang menghitung.

    return new Response(res.body, { status: 200, headers });
  } catch (err) {
    // DIAGNOSTIK SEMENTARA (status 200 agar terlihat pada pengujian).
    const e = err as Error;
    return Response.json(
      {
        ok: false,
        error: { code: "internal", message: "Gagal memproses unduhan." },
        diag: { step, name: e?.name, message: e?.message, stack: e?.stack?.split("\n").slice(0, 4) },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
