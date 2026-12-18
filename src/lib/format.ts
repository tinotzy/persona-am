/** Utilitas salin, bagikan, format waktu (client-side). */

/**
 * Salin teks ke clipboard. Return true bila berhasil.
 * Fallback: textarea + execCommand (peramban lama / konteks non-https).
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* lanjut ke fallback */
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * Bagikan tautan via Web Share API; bila tidak tersedia → salin.
 * Return "shared" | "copied" | "dismissed" | "failed".
 */
export async function shareUrl(url: string, title?: string): Promise<"shared" | "copied" | "dismissed" | "failed"> {
  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({ url, title });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "dismissed";
      // Gagal share → jatuh ke salin.
    }
  }
  const ok = await copyText(url);
  return ok ? "copied" : "failed";
}

/** Baca clipboard dengan aman; null bila ditolak/tidak tersedia. */
export async function readClipboard(): Promise<string | null> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
    try {
      return await navigator.clipboard.readText();
    } catch {
      return null;
    }
  }
  return null;
}

/** Format tanggal/waktu lokal Indonesia. */
export function formatDateTime(epochMs: number): string {
  try {
    return new Date(epochMs).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return new Date(epochMs).toISOString();
  }
}

/** "2 menit lalu", "kemarin", dst. */
export function formatRelative(epochMs: number, now = Date.now()): string {
  const diff = Math.max(0, now - epochMs);
  const menit = Math.floor(diff / 60_000);
  if (menit < 1) return "baru saja";
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari < 7) return `${hari} hari lalu`;
  return formatDateTime(epochMs);
}

/** Format durasi detik → m:ss. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Format angka (1.234). */
export function formatCount(n: number): string {
  if (!Number.isFinite(n)) return "0";
  return new Intl.NumberFormat("id-ID").format(n);
}

/** Format byte → MB. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Potong teks panjang. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}
