import { HISTORY_LIMIT, LIBRARY_LIMIT } from "@/lib/constants";
import type { HistoryEntry, LibraryItem, Settings } from "@/types";

/* ------------------------------------------------------------------ */
/* Riwayat — logika murni (mudah diuji)                                */
/* ------------------------------------------------------------------ */

/**
 * Simpan/permbarui entri riwayat di posisi teratas.
 * Entri dengan id (URL) sama dipindah ke atas, tidak diduplikasi.
 */
export function upsertHistory(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const rest = list.filter((x) => x.id !== entry.id);
  return [entry, ...rest];
}

/**
 * Terapkan batas jumlah riwayat. Entri favorit SELALU dipertahankan
 * berapa pun jumlahnya; batas hanya memotong entri non-favorit terlama.
 */
export function pruneHistory(list: HistoryEntry[], limit: number): HistoryEntry[] {
  if (list.length <= limit) return list;
  const kept: HistoryEntry[] = [];
  let nonFav = 0;
  for (const item of list) {
    if (item.fav) {
      kept.push(item);
      continue;
    }
    if (nonFav < limit) {
      kept.push(item);
      nonFav += 1;
    }
  }
  return kept;
}

/** Terapkan pengaturan (simpan & batasi) lalu tulis kembali. */
export function applyHistorySettings(
  list: HistoryEntry[],
  settings: Pick<Settings, "limitHistory">,
): HistoryEntry[] {
  return settings.limitHistory ? pruneHistory(list, HISTORY_LIMIT) : list;
}

export function toggleHistoryFav(list: HistoryEntry[], id: string): HistoryEntry[] {
  return list.map((x) => (x.id === id ? { ...x, fav: !x.fav } : x));
}

export function removeHistory(list: HistoryEntry[], id: string): HistoryEntry[] {
  return list.filter((x) => x.id !== id);
}

/** Filter riwayat: pencarian teks + opsi favorit saja. */
export function filterHistory(
  list: HistoryEntry[],
  query: string,
  favOnly: boolean,
): HistoryEntry[] {
  const q = query.trim().toLowerCase();
  return list.filter((entry) => {
    if (favOnly && !entry.fav) return false;
    if (!q) return true;
    const haystack = `${entry.title} ${entry.author} ${entry.id} ${entry.links.join(" ")}`.toLowerCase();
    return haystack.includes(q);
  });
}

/* ------------------------------------------------------------------ */
/* Library                                                             */
/* ------------------------------------------------------------------ */

export function upsertLibrary(list: LibraryItem[], item: LibraryItem): LibraryItem[] {
  const rest = list.filter((x) => x.id !== item.id);
  return [item, ...rest];
}

export function removeLibrary(list: LibraryItem[], id: string): LibraryItem[] {
  return list.filter((x) => x.id !== id);
}

export function toggleLibraryFav(list: LibraryItem[], id: string): LibraryItem[] {
  return list.map((x) => (x.id === id ? { ...x, fav: !x.fav } : x));
}

export function isSavedLibrary(list: LibraryItem[], id: string): boolean {
  return list.some((x) => x.id === id);
}

export function pruneLibrary(list: LibraryItem[]): LibraryItem[] {
  if (list.length <= LIBRARY_LIMIT) return list;
  return list.slice(0, LIBRARY_LIMIT);
}

export function filterLibrary(list: LibraryItem[], query: string, favOnly: boolean): LibraryItem[] {
  const q = query.trim().toLowerCase();
  return list.filter((item) => {
    if (favOnly && !item.fav) return false;
    if (!q) return true;
    const haystack = `${item.id} ${item.sourceTitle} ${item.sourceUrl}`.toLowerCase();
    return haystack.includes(q);
  });
}
