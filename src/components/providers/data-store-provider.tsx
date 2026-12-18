"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  isHistoryEntryArray,
  isLibraryItemArray,
  readStored,
  writeStored,
} from "@/lib/storage";
import {
  applyHistorySettings,
  pruneLibrary,
  removeHistory,
  removeLibrary,
  toggleHistoryFav,
  toggleLibraryFav,
  upsertHistory,
  upsertLibrary,
} from "@/lib/store-logic";
import type { HistoryEntry, LibraryItem } from "@/types";
import { useSettings } from "@/components/providers/settings-provider";
import { useToast } from "@/components/providers/toast-provider";

interface DataStoreValue {
  history: HistoryEntry[];
  library: LibraryItem[];
  hydrated: boolean;
  /** Tambah/permbarui entri riwayat (otomatis hormati pengaturan). */
  addHistory: (entry: HistoryEntry) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;
  clearLibrary: () => void;
  toggleFavHistory: (id: string) => void;
  savePreset: (item: LibraryItem) => void;
  removePreset: (id: string) => void;
  toggleFavPreset: (id: string) => void;
  isSaved: (id: string) => boolean;
}

const DataStoreContext = createContext<DataStoreValue | null>(null);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const { settings, hydrated: settingsHydrated } = useSettings();
  const { error: toastError, success: toastSuccess } = useToast();

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const loadedOnce = useRef(false);

  // Muat data perangkat setelah pengaturan siap.
  useEffect(() => {
    if (!settingsHydrated || loadedOnce.current) return;
    loadedOnce.current = true;

    const hist = readStored<HistoryEntry[]>(STORAGE_KEYS.history, [], isHistoryEntryArray);
    const lib = readStored<LibraryItem[]>(STORAGE_KEYS.library, [], isLibraryItemArray);

    let histValue = hist.value;
    if (hist.corrupted) {
      toastError("Data riwayat rusak dan telah dibersihkan.");
    } else {
      const pruned = applyHistorySettings(histValue, settings);
      if (pruned.length !== histValue.length) histValue = pruned;
    }
    let libValue = lib.value;
    if (lib.corrupted) {
      toastError("Data library rusak dan telah dibersihkan.");
    } else {
      const prunedLib = pruneLibrary(libValue);
      if (prunedLib.length !== libValue.length) libValue = prunedLib;
    }

    setHistory(histValue);
    setLibrary(libValue);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsHydrated]);

  const persistHistory = useCallback(
    (next: HistoryEntry[]) => {
      const ok = writeStored(STORAGE_KEYS.history, next);
      if (!ok) toastError("Penyimpanan penuh — riwayat tidak dapat disimpan.");
      return ok;
    },
    [toastError],
  );

  const persistLibrary = useCallback(
    (next: LibraryItem[]) => {
      const ok = writeStored(STORAGE_KEYS.library, next);
      if (!ok) toastError("Penyimpanan penuh — library tidak dapat disimpan.");
      return ok;
    },
    [toastError],
  );

  const addHistory = useCallback(
    (entry: HistoryEntry) => {
      if (!settings.saveHistory) return;
      setHistory((prev) => {
        const next = applyHistorySettings(upsertHistory(prev, entry), settings);
        persistHistory(next);
        return next;
      });
    },
    [settings, persistHistory],
  );

  const deleteHistory = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const next = removeHistory(prev, id);
        persistHistory(next);
        return next;
      });
    },
    [persistHistory],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    persistHistory([]);
    toastSuccess("Riwayat dibersihkan.");
  }, [persistHistory, toastSuccess]);

  const clearLibrary = useCallback(() => {
    setLibrary([]);
    persistLibrary([]);
    toastSuccess("Preset library dikosongkan.");
  }, [persistLibrary, toastSuccess]);

  const toggleFavHistory = useCallback(
    (id: string) => {
      setHistory((prev) => {
        // Naikkan entri ke atas agar favorit mudah dilihat, lalu terapkan batas.
        const withFav = toggleHistoryFav(prev, id);
        const target = withFav.find((x) => x.id === id);
        const rest = withFav.filter((x) => x.id !== id);
        const next = target ? applyHistorySettings([target, ...rest], settings) : withFav;
        persistHistory(next);
        return next;
      });
    },
    [settings, persistHistory],
  );

  const savePreset = useCallback(
    (item: LibraryItem) => {
      setLibrary((prev) => {
        const next = pruneLibrary(upsertLibrary(prev, item));
        persistLibrary(next);
        return next;
      });
      toastSuccess("Preset disimpan ke library.");
    },
    [persistLibrary, toastSuccess],
  );

  const removePreset = useCallback(
    (id: string) => {
      setLibrary((prev) => {
        const next = removeLibrary(prev, id);
        persistLibrary(next);
        return next;
      });
    },
    [persistLibrary],
  );

  const toggleFavPreset = useCallback(
    (id: string) => {
      setLibrary((prev) => {
        const next = toggleLibraryFav(prev, id);
        persistLibrary(next);
        return next;
      });
    },
    [persistLibrary],
  );

  const isSaved = useCallback(
    (id: string) => library.some((x) => x.id === id),
    [library],
  );

  // Sinkron antar-tab.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEYS.history && e.newValue !== null) {
        try {
          const parsed: unknown = JSON.parse(e.newValue);
          if (isHistoryEntryArray(parsed)) setHistory(parsed);
        } catch {
          /* abaikan */
        }
      }
      if (e.key === STORAGE_KEYS.library && e.newValue !== null) {
        try {
          const parsed: unknown = JSON.parse(e.newValue);
          if (isLibraryItemArray(parsed)) setLibrary(parsed);
        } catch {
          /* abaikan */
        }
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<DataStoreValue>(
    () => ({
      history,
      library,
      hydrated,
      addHistory,
      deleteHistory,
      clearHistory,
      clearLibrary,
      toggleFavHistory,
      savePreset,
      removePreset,
      toggleFavPreset,
      isSaved,
    }),
    [
      history,
      library,
      hydrated,
      addHistory,
      deleteHistory,
      clearHistory,
      clearLibrary,
      toggleFavHistory,
      savePreset,
      removePreset,
      toggleFavPreset,
      isSaved,
    ],
  );

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

export function useDataStore(): DataStoreValue {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error("useDataStore harus dipakai di dalam DataStoreProvider");
  return ctx;
}
