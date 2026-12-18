"use client";

import { useCallback, useRef, useState } from "react";
import { Clipboard, Eraser, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { parseTikTokUrl } from "@/lib/validation";
import { readClipboard } from "@/lib/format";
import type { FinderResponse } from "@/types";

export interface FinderFormProps {
  loading: boolean;
  onSubmit: (url: string) => void;
  onReset: () => void;
  initialUrl?: string;
}

/**
 * Form input link TikTok: Tempel (clipboard), Hapus, validasi, Cari Preset.
 * Dipakai di AM Finder dan halaman Downloader (dengan label disesuaikan).
 */
export function FinderForm({ loading, onSubmit, onReset, initialUrl = "" }: FinderFormProps) {
  const [value, setValue] = useState(initialUrl);
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toast = useToast();

  const handlePaste = useCallback(async () => {
    const text = await readClipboard();
    if (text === null) {
      toast.info("Peramban menolak akses clipboard. Tahan kolom lalu pilih Tempel.");
      inputRef.current?.focus();
      return;
    }
    const trimmed = text.trim();
    if (!trimmed) {
      toast.info("Clipboard kosong.");
      return;
    }
    setValue(trimmed);
    setInvalid(false);
  }, [toast]);

  const handleClear = useCallback(() => {
    setValue("");
    setInvalid(false);
    onReset();
    inputRef.current?.focus();
  }, [onReset]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const parsed = parseTikTokUrl(value);
      if (!parsed) {
        setInvalid(true);
        inputRef.current?.focus();
        return;
      }
      setInvalid(false);
      onSubmit(parsed);
    },
    [value, onSubmit],
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="tiktok-url" className="mono mb-2.5 block text-[11px] tracking-[0.16em] text-mute uppercase">
        Link TikTok
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id="tiktok-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="https://vt.tiktok.com/..."
          className="input pr-11"
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "tiktok-url-error" : "tiktok-url-hint"}
          onChange={(e) => {
            setValue(e.target.value);
            if (invalid) setInvalid(false);
          }}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Hapus input"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-2 text-mute transition-all duration-150 hover:text-ink active:scale-90"
          >
            <Eraser size={16} />
          </button>
        )}
      </div>

      <p
        id={invalid ? "tiktok-url-error" : "tiktok-url-hint"}
        className={`mt-2 text-[12px] leading-relaxed ${invalid ? "text-err" : "text-mute"}`}
        role={invalid ? "alert" : undefined}
      >
        {invalid
          ? "Link tidak valid. Contoh: https://vt.tiktok.com/xxxx atau https://www.tiktok.com/@akun/video/123"
          : "Didukung: vt.tiktok.com, vm.tiktok.com, www.tiktok.com."}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={handlePaste} icon={<Clipboard size={14} />} disabled={loading}>
          Tempel
        </Button>
        <Button variant="ghost" onClick={handleClear} disabled={loading || !value}>
          Hapus
        </Button>
      </div>

      <div className="mt-3">
        <Button type="submit" variant="accent" block size="lg" loading={loading} icon={<Search size={16} />}>
          {loading ? "Mencari…" : "Cari Preset"}
        </Button>
      </div>
    </form>
  );
}

/** Ambil pesan error dari respons API finder. */
export function finderErrorMessage(res: FinderResponse): string {
  return res.error?.message ?? "Permintaan gagal diproses.";
}
