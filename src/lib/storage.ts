/**
 * Aman baca/tulis localStorage: menangani JSON rusak, quota, dan skema.
 * Semua data hanya disimpan di perangkat pengguna.
 */

export type CorruptionReason = "parse" | "shape" | "quota" | "unknown";

export interface ReadResult<T> {
  value: T;
  /** true bila data lama rusak dan diganti default. */
  corrupted: boolean;
  reason?: CorruptionReason;
}

function canUseStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

/**
 * Baca JSON dari key. Jika rusak/ketidakcocokan validasi → kembalikan default
 * dan (opsional) bersihkan key rusak tersebut.
 */
export function readStored<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): ReadResult<T> {
  if (!canUseStorage()) return { value: fallback, corrupted: false };
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return { value: fallback, corrupted: false, reason: "unknown" };
  }
  if (raw === null) return { value: fallback, corrupted: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      // Skema tidak cocok → reset key itu saja.
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* abaikan */
      }
      return { value: fallback, corrupted: true, reason: "shape" };
    }
    return { value: parsed as T, corrupted: false };
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* abaikan */
    }
    return { value: fallback, corrupted: true, reason: "parse" };
  }
}

/** Tulis JSON. false bila gagal (mis. kuota penuh). */
export function writeStored(key: string, value: unknown): boolean {
  if (!canUseStorage()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Hapus key dengan aman. */
export function removeStored(key: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* abaikan */
  }
}

/* ------------------------------------------------------------------ */
/* Validator skema                                                     */
/* ------------------------------------------------------------------ */

export function isHistoryEntryArray(value: unknown): value is import("@/types").HistoryEntry[] {
  if (!Array.isArray(value)) return false;
  return value.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const e = item as Record<string, unknown>;
    return (
      typeof e.id === "string" &&
      typeof e.time === "number" &&
      typeof e.title === "string" &&
      typeof e.author === "string" &&
      typeof e.thumbnail === "string" &&
      typeof e.fav === "boolean" &&
      Array.isArray(e.links) &&
      e.links.every((l) => typeof l === "string")
    );
  });
}

export function isLibraryItemArray(value: unknown): value is import("@/types").LibraryItem[] {
  if (!Array.isArray(value)) return false;
  return value.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const e = item as Record<string, unknown>;
    return (
      typeof e.id === "string" &&
      typeof e.savedAt === "number" &&
      typeof e.sourceUrl === "string" &&
      typeof e.sourceTitle === "string" &&
      typeof e.fav === "boolean"
    );
  });
}

export function isSettingsShape(value: unknown): value is import("@/types").Settings {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.saveHistory === "boolean" &&
    typeof s.limitHistory === "boolean" &&
    typeof s.calm === "boolean"
  );
}
