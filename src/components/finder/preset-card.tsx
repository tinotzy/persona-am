"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, Check, Copy, ExternalLink, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { useDataStore } from "@/components/providers/data-store-provider";
import { copyText, shareUrl, truncate } from "@/lib/format";

interface PresetCardProps {
  url: string;
  index: number;
  /** Info video sumber (untuk penyimpanan ke library). */
  sourceUrl?: string;
  sourceTitle?: string;
  /** Sembunyikan tombol simpan (mis. di halaman library itu sendiri). */
  hideSave?: boolean;
}

/**
 * Kartu hasil preset: Buka, Salin, Bagikan, Simpan ke library.
 * Animasi stagger mengikuti urutan.
 */
export function PresetCard({ url, index, sourceUrl = "", sourceTitle = "", hideSave = false }: PresetCardProps) {
  const toast = useToast();
  const { savePreset, removePreset, isSaved } = useDataStore();
  const [justCopied, setJustCopied] = useState(false);
  const saved = isSaved(url);

  const handleCopy = async () => {
    const ok = await copyText(url);
    if (ok) {
      setJustCopied(true);
      toast.success("Link preset tersalin.");
      window.setTimeout(() => setJustCopied(false), 1400);
    } else {
      toast.error("Gagal menyalin link.");
    }
  };

  const handleShare = async () => {
    const result = await shareUrl(url, sourceTitle || "Preset Alight Motion");
    if (result === "copied") toast.success("Link disalin (bagikan tidak tersedia).");
    else if (result === "failed") toast.error("Gagal membagikan link.");
  };

  const handleSave = () => {
    if (saved) {
      removePreset(url);
      toast.info("Preset dihapus dari library.");
    } else {
      savePreset({
        id: url,
        savedAt: Date.now(),
        sourceUrl,
        sourceTitle,
        fav: false,
      });
    }
  };

  return (
    <article
      className="panel panel-hover animate-rise-in reveal p-4"
      style={{ ["--i" as string]: index }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mono text-[11px] tracking-[0.14em] text-mute uppercase">
            Preset {String(index + 1).padStart(2, "0")}
          </p>
          <p className="mono mt-1.5 break-all text-[12.5px] leading-relaxed text-dim" title={url}>
            {truncate(url, 84)}
          </p>
        </div>
        <span className="mt-0.5 h-2 w-2 flex-none rounded-full bg-accent" aria-hidden />
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-accent btn-sm"
        >
          <ExternalLink size={13} aria-hidden />
          <span>Buka preset</span>
        </a>
        <Button size="sm" variant="outline" onClick={handleCopy} icon={justCopied ? <Check size={13} /> : <Copy size={13} />}>
          {justCopied ? "Tersalin" : "Salin link"}
        </Button>
        <Button size="sm" variant="ghost" onClick={handleShare} icon={<Share2 size={13} />}>
          Bagikan
        </Button>
        {!hideSave && (
          <Button
            size="sm"
            variant={saved ? "ghost" : "ghost"}
            onClick={handleSave}
            icon={saved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
            aria-pressed={saved}
            className={saved ? "border-accent/40 text-accent" : ""}
          >
            {saved ? "Tersimpan" : "Simpan"}
          </Button>
        )}
      </div>
    </article>
  );
}
