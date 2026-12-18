import { NextResponse } from "next/server";

/** Respons JSON error standar API. */
export function apiError(
  status: number,
  code: string,
  message: string,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json(
    { ok: false, error: { code, message }, ...(extra ?? {}) },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(status === 429 ? { "Retry-After": String(extra?.retryAfterSec ?? 30) } : {}),
      },
    },
  );
}

export function apiOk(body: Record<string, unknown>): NextResponse {
  return NextResponse.json(body, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
