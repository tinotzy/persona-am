/**
 * Fetch aman ke upstream: timeout, pembatas ukuran respons, error terklasifikasi.
 */

export type UpstreamFailure = "timeout" | "network" | "http" | "bad_json";

export interface UpstreamResult<T> {
  ok: boolean;
  data?: T;
  text?: string;
  failure?: UpstreamFailure;
  status?: number;
}

const MAX_TEXT_BYTES = 2 * 1024 * 1024; // 2 MB teks mentah cukup untuk skrape preset

/** GET dan baca sebagai teks, dengan timeout & guard ukuran. */
export async function fetchText(
  url: string,
  timeoutMs: number,
  init?: RequestInit,
): Promise<UpstreamResult<string>> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      method: "GET",
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
      headers: {
        Accept: "*/*",
        "User-Agent": "PersonaAM/1.0 (+https://github.com/tinotzy/persona-am)",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof DOMException && (err.name === "TimeoutError" || err.name === "AbortError")) {
      return { ok: false, failure: "timeout" };
    }
    return { ok: false, failure: "network" };
  }

  if (!res.ok) {
    // Baca ringkas untuk pesan debug, lalu buang.
    return { ok: false, failure: "http", status: res.status };
  }

  const len = res.headers.get("content-length");
  if (len && Number.parseInt(len, 10) > MAX_TEXT_BYTES) {
    return { ok: false, failure: "http", status: 413 };
  }

  try {
    const text = await res.text();
    if (text.length > MAX_TEXT_BYTES) {
      return { ok: false, failure: "http", status: 413 };
    }
    return { ok: true, text };
  } catch {
    return { ok: false, failure: "network" };
  }
}

/** GET JSON dengan timeout. */
export async function fetchJson<T>(
  url: string,
  timeoutMs: number,
): Promise<UpstreamResult<T>> {
  const base = await fetchText(url, timeoutMs, {
    headers: { Accept: "application/json" },
  });
  if (!base.ok || base.text === undefined) {
    return { ok: false, failure: base.failure, status: base.status };
  }
  try {
    const data = JSON.parse(base.text) as T;
    return { ok: true, data, text: base.text };
  } catch {
    return { ok: false, failure: "bad_json" };
  }
}
