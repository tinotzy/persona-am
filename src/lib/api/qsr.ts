/**
 * Adapter server-side untuk layanan aktivasi AM Premium (api.qsr.web.id).
 *
 * Kontrak diaudit live pada 2026-12-18 (lihat results/smoke-latest.txt):
 * - GET /alight/send?apikey=qsr&email=…  → 200 {"status":true,"message":"Magic link berhasil dikirim ke email!"}
 * - GET /alight/verify?apikey=qsr&email=…&link=… → 400 {"status":false,"error":"Gagal mengekstrak oobCode."} untuk link palsu
 * - tanpa apikey → {"status":false,"error":"Apikey invalid"}
 *
 * Aturan keamanan:
 * - Semua pemanggilan dari server; apikey TIDAK PERNAH sampai ke frontend.
 * - Hanya HTTPS; redirect tidak diikuti.
 * - Email & magic link TIDAK PERNAH dicatat ke log (file ini tidak punya log sama sekali).
 * - Pesan error tidak pernah menyertakan URL (URL memuat email).
 */

const SEND_ENDPOINT = "https://api.qsr.web.id/alight/send";
const VERIFY_ENDPOINT = "https://api.qsr.web.id/alight/verify";

/** API key layanan qsr — hanya untuk pemakaian server. Bisa dioverride via env. */
const API_KEY = process.env.QSR_API_KEY || "qsr";

const UPSTREAM_TIMEOUT_MS = 30_000;

export type QsrOutcome = "ok" | "unknown" | "fail";

export type QsrCallResult =
  | { ok: true; outcome: QsrOutcome; message: string | null }
  | { ok: false; reason: "timeout" | "network" };

type RespondedResult = { kind: "responded"; httpOk: boolean; json: unknown };

/** Ambil pesan manusiawi dari body respons (message/msg/error/reason, rekursif). */
function pickMessage(value: unknown, depth = 0): string | null {
  if (depth > 4 || value === null || typeof value !== "object") return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = pickMessage(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  const obj = value as Record<string, unknown>;
  for (const key of ["message", "msg", "error", "reason"]) {
    const v = obj[key];
    if (typeof v === "string" && v) return v.slice(0, 500);
  }
  for (const v of Object.values(obj)) {
    const found = pickMessage(v, depth + 1);
    if (found) return found;
  }
  return null;
}

/**
 * Penilaian hasil — port setia dari fungsi `outcome()` file referensi:
 * status true + HTTP OK → ok; status false/error → fail; dst.
 */
function decideOutcome(json: unknown, httpOk: boolean): QsrOutcome {
  if (json && typeof json === "object" && !Array.isArray(json)) {
    const j = json as Record<string, unknown>;
    if (j.status === true) return httpOk ? "ok" : "unknown";
    if (j.status === false || j.error) return "fail";
  }
  if (!httpOk) return "fail";
  if (!json || typeof json !== "object" || Array.isArray(json)) return "unknown";
  const j = json as Record<string, unknown>;
  if (j.error) return "fail";
  const flag = [j.success, j.ok, j.status].find((v) => v !== undefined);
  if (
    flag === true ||
    flag === 200 ||
    (typeof flag === "string" && /^(success|ok|true|sent|active)$/i.test(flag))
  ) {
    return "ok";
  }
  if (
    flag === false ||
    (typeof flag === "number" && flag >= 400) ||
    (typeof flag === "string" && /^(error|fail|failed|false|invalid|expired)$/i.test(flag))
  ) {
    return "fail";
  }
  return "unknown";
}

/** GET ke qsr dengan timeout; tidak pernah melempar. Tidak ada log. */
async function callQsr(url: string): Promise<RespondedResult | { kind: "timeout" } | { kind: "network" }> {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "error",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const text = await res.text();
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { kind: "responded", httpOk: res.ok, json };
  } catch (err) {
    if (err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")) {
      return { kind: "timeout" };
    }
    return { kind: "network" };
  }
}

function toResult(res: RespondedResult | { kind: "timeout" } | { kind: "network" }): QsrCallResult {
  if (res.kind === "timeout") return { ok: false, reason: "timeout" };
  if (res.kind === "network") return { ok: false, reason: "network" };
  return {
    ok: true,
    outcome: decideOutcome(res.json, res.httpOk),
    message: pickMessage(res.json),
  };
}

/** Kirim permintaan magic link ke email (endpoint /alight/send). */
export async function sendMagicLink(email: string): Promise<QsrCallResult> {
  const url = `${SEND_ENDPOINT}?${new URLSearchParams({ apikey: API_KEY, email })}`;
  return toResult(await callQsr(url));
}

/** Proses magic link hasil email (endpoint /alight/verify). */
export async function verifyMagicLink(email: string, link: string): Promise<QsrCallResult> {
  const url = `${VERIFY_ENDPOINT}?${new URLSearchParams({ apikey: API_KEY, email, link })}`;
  return toResult(await callQsr(url));
}
