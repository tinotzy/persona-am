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
import { readStored, writeStored, isSettingsShape } from "@/lib/storage";
import type { Settings } from "@/types";

export const DEFAULT_SETTINGS: Settings = {
  saveHistory: true,
  limitHistory: true,
  calm: false,
};

interface SettingsContextValue {
  settings: Settings;
  hydrated: boolean;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const firstLoad = useRef(true);

  // Muat dari localStorage setelah hidrasi (hindari ketidakcocokan SSR).
  useEffect(() => {
    const { value, corrupted } = readStored<Settings>(
      STORAGE_KEYS.settings,
      DEFAULT_SETTINGS,
      isSettingsShape,
    );
    const merged = { ...DEFAULT_SETTINGS, ...value };
    setSettings(merged);
    document.documentElement.dataset.calm = merged.calm ? "1" : "0";
    setHydrated(true);

    if (corrupted && "addToast" in window) {
      // no-op: pengumuman korupsi storage ditangani oleh shell.
    }
    firstLoad.current = false;
  }, []);

  // Sinkron antar-tab.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEYS.settings || e.newValue === null) return;
      try {
        const parsed: unknown = JSON.parse(e.newValue);
        if (isSettingsShape(parsed)) {
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        }
      } catch {
        /* data rusak — abaikan */
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSetting = useCallback(
    <K extends keyof Settings>(key: K, value: Settings[K]) => {
      setSettings((prev) => {
        const next: Settings = { ...prev, [key]: value };
        writeStored(STORAGE_KEYS.settings, next);
        if (key === "calm") {
          document.documentElement.dataset.calm = value ? "1" : "0";
        }
        return next;
      });
    },
    [],
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    writeStored(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    document.documentElement.dataset.calm = "0";
  }, []);

  const value = useMemo(
    () => ({ settings, hydrated, updateSetting, resetSettings }),
    [settings, hydrated, updateSetting, resetSettings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings harus dipakai di dalam SettingsProvider");
  return ctx;
}
