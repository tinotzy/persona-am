import { NextResponse } from "next/server";

/**
 * Penghitung kunjungan situs (visit counter) — hanya untuk publik.
 *
 * Sumber data: Abacus (abacus.jasoncameron.dev) — layanan counter gratis,
 * tanpa API key: GET /hit/{ns}/{key} (naikkan) dan /get/{ns}/{key} (baca).
 * Gagal → { ok: false, count: null } (jujur, tanpa angka karangan).
 */

export const runtime = "edge";
export const dynamic = "force-dynamic";

const UA = "PersonaAM/1.0";
const ABACUS = "https://abacus.jasoncameron.dev";
const NS = "persona-am.vercel.app"; // namespace = domain situs (disarankan Abacus)
const KEY = "visits";

/** Ambil angka dari berbagai bentuk respons ({value}, {count}, angka polos, nested). */
function parseCount(text: string): number | null {
  const t = text.trim();
  if (/^\d+$/.test(t)) return Number(t);
  let data: unknown;
  try {
    data = JSON.parse(t);
  } catch {
    return null;
  }
  const walk = (v: unknown, depth: number): number | null => {
    if (depth > 4) return null;
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && /^\d+$/.test(v)) return Number(v);
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      for (const k of ["value", "count", "total", "count_value"]) {
        if (k in o) {
          const c = walk(o[k], depth + 1);
          if (c !== null) return c;
        }
      }
      for (const k of ["data", "result", "counter"]) {
        if (k in o) {
          const c = walk(o[k], depth + 1);
          if (c !== null) return c;
        }
      }
    }
    return null;
  };
  return walk(data, 0);
}

async function abacusCall(action: "hit" | "get"): Promise<number | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5_000);
  try {
    const r = await fetch(`${ABACUS}/${action}/${NS}/${KEY}`, {
      cache: "no-store",
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: ctrl.signal,
    });
    // Counter belum pernah dibuat → berarti belum ada kunjungan.
    if (r.status === 404 && action === "get") return 0;
    if (!r.ok) return null;
    return parseCount(await r.text());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(req: Request) {
  const hit = new URL(req.url).searchParams.get("hit") === "1";
  const count = await abacusCall(hit ? "hit" : "get");
  const body =
    count !== null
      ? { ok: true, count, src: "abacus" }
      : { ok: false, count: null, src: null, message: "Layanan penghitung tidak tersedia" };
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
