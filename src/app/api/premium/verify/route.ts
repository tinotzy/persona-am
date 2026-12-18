import { checkRateLimit, clientIp } from "@/lib/api/rate-limit";
import { apiError } from "@/lib/api/respond";
import { verifyMagicLink } from "@/lib/api/qsr";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

/**
 * POST /api/premium/verify — proses magic link aktivasi Premium lewat
 * layanan qsr (api.qsr.web.id). Status "Premium aktif" HANYA ditampilkan
 * bila respons verifikasi benar-benar mengonfirmasi (outcome "ok").
 * Magic link tidak dicatat ke log.
 */

const EMAIL_RE = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;

function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email || email.length > 254 || email.includes("..") || !EMAIL_RE.test(email)) {
    return "Format email tidak valid.";
  }
  if (!/@gmail\.com$/i.test(email)) {
    return "Gunakan email Gmail (@gmail.com).";
  }
  return null;
}

function validateLink(raw: string): string | null {
  const link = raw.trim();
  if (!link || link.length > 2048) {
    return "Magic link tidak valid.";
  }
  let parsed: URL;
  try {
    parsed = new URL(link);
  } catch {
    return "Tempel link lengkap dari email, diawali https://";
  }
  if (parsed.protocol !== "https:") {
    return "Magic link tidak valid. Hanya link https:// yang diterima.";
  }
  return null;
}

export async function POST(request: Request): Promise<Response> {
  const ip = clientIp(request);
  const rate = checkRateLimit(`prem-verify:${ip}`, 10);
  if (!rate.allowed) {
    return apiError(429, "rate_limited", "Terlalu banyak permintaan verifikasi. Coba lagi nanti.", {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "invalid_body", "Format permintaan tidak valid.");
  }
  const email = typeof (body as { email?: unknown } | null)?.email === "string"
    ? (body as { email: string }).email
    : "";
  const link = typeof (body as { link?: unknown } | null)?.link === "string"
    ? (body as { link: string }).link
    : "";

  const badEmail = validateEmail(email);
  if (badEmail) return apiError(400, "invalid_email", badEmail);
  const badLink = validateLink(link);
  if (badLink) return apiError(400, "invalid_link", badLink);

  const result = await verifyMagicLink(email.trim(), link.trim());
  if (!result.ok) {
    return result.reason === "timeout"
      ? apiError(504, "upstream_timeout", "Layanan aktivasi tidak merespons dalam 30 detik. Coba lagi.")
      : apiError(502, "upstream_unreachable", "Layanan aktivasi tidak bisa dihubungi. Coba lagi nanti.");
  }

  return Response.json(
    { ok: true, outcome: result.outcome, message: result.message },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
