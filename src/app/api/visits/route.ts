import { NextResponse } from "next/server";

/**
 * Penghitung kunjungan situs (visit counter) — hanya untuk publik.
 *
 * Sumber data: layanan counter eksternal gratis tanpa API key.
 * Rantai: counterapi.dev (atomik) → kvdb.io (baca-tulis).
 * Gagal semua → { ok: false, count: null } (jujur, tanpa angka karangan).
 */

export const runtime = "edge";
export const dynamic = "force-dynamic";

const UA = "PersonaAM/1.0";
const COUNTERAPI = "https://api.counterapi.dev/v1/persona-am/visits";
const KVDB = "https://kvdb.io/persona-am-visits";

/** Ambil angka dari berbagai bentuk respons (angka polos, {count}, {value}, nested). */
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
      for (const k of ["count", "value", "count_value", "total"]) {
        if (k in o) {
          const c = walk(o[k], depth + 1);
          if (c !== null) return c;
        }
      }
      for (const k of ["data", "counter", "result"]) {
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

async function fetchText(url: string, init?: RequestInit): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5_000);
  try {
    const r = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: { "User-Agent": UA, ...(init?.headers ?? {}) },
      signal: ctrl.signal,
    });
    if (!r.ok) return null;
    return await r.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fromCounterapi(hit: boolean): Promise<number | null> {
  const text = await fetchText(hit ? `${COUNTERAPI}/up` : COUNTERAPI);
  return text === null ? null : parseCount(text);
}

async function fromKvdb(hit: boolean): Promise<number | null> {
  const curText = await fetchText(KVDB);
  const cur = curText === null ? null : parseInt(curText.trim(), 10);
  const base = cur !== null && Number.isFinite(cur) ? cur : 0;
  if (!hit) return curText === null ? null : base;
  const next = base + 1;
  const ok = await fetchText(KVDB, {
    method: "PUT",
    headers: { "Content-Type": "text/plain" },
    body: String(next),
  });
  return ok === null ? null : next;
}

export async function GET(req: Request) {
  const hit = new URL(req.url).searchParams.get("hit") === "1";

  const counter = await fromCounterapi(hit);
  if (counter !== null) {
    return NextResponse.json({ ok: true, count: counter, src: "counterapi" });
  }

  const kv = await fromKvdb(hit);
  if (kv !== null) {
    return NextResponse.json({ ok: true, count: kv, src: "kvdb" });
  }

  return NextResponse.json(
    { ok: false, count: null, src: null, message: "Layanan penghitung tidak tersedia" },
    { status: 200 },
  );
}
