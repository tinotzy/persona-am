import { checkRateLimit, clientIp } from "@/lib/api/rate-limit";
import { apiError } from "@/lib/api/respond";
import { sendMagicLink } from "@/lib/api/qsr";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

/**
 * POST /api/premium/send — kirim permintaan magic link aktivasi Premium
 * ke layanan qsr (api.qsr.web.id). Server-side saja: apikey tidak pernah
 * menyentuh frontend; email tidak dicatat ke log.
 */

const EMAIL_RE = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;

function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email || email.length > 254 || email.includes("..") || !EMAIL_RE.test(email)) {
    return "Format email tidak valid. Contoh yang benar: nama@gmail.com";
  }
  if (!/@gmail\.com$/i.test(email)) {
    return "Gunakan email Gmail (@gmail.com).";
  }
  return null;
}

export async function POST(request: Request): Promise<Response> {
  const ip = clientIp(request);
  const rate = checkRateLimit(`prem-send:${ip}`, 5);
  if (!rate.allowed) {
    return apiError(429, "rate_limited", "Terlalu banyak permintaan kirim link. Coba lagi nanti.", {
      retryAfterSec: rate.retryAfterSec,
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "invalid_body", "Format permintaan tidak valid.");
  }
  const email =
    typeof (body as { email?: unknown } | null)?.email === "string"
      ? ((body as { email: string }).email)
      : "";
  const invalid = validateEmail(email);
  if (invalid) {
    return apiError(400, "invalid_email", invalid);
  }

  const result = await sendMagicLink(email.trim());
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
