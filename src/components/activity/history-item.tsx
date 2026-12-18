"use client";

import { useState } from "react";
import { ChevronDown, Copy, ExternalLink, Star, Trash2 } from "lucide-react";
import { PresetCard } from "@/components/finder/preset-card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { useDataStore } from "@/components/providers/data-store-provider";
import { copyText, formatRelative } from "@/lib/format";
import type { HistoryEntry } from "@/types";

interface HistoryItemProps {
  entry: HistoryEntry;
  index: number;
  onDelete: (entry: HistoryEntry) => void;
}

export function HistoryItem({ entry, index, onDelete }: HistoryItemProps) {
  const [open, setOpen] = useState(false);
  const { toggleFavHistory } = useDataStore();
  const toast = useToast();

  const heading = entry.title || entry.id;
  const letter = (entry.title || entry.author || "P").trim().charAt(0).toUpperCase() || "P";

  const copyId = async () => {
    const ok = await copyText(entry.id);
    toast[ok ? "success" : "error"](ok ? "Link TikTok tersalin." : "Gagal menyalin link.");
  };

  return (
    <article
      className="panel panel-hover animate-rise-in reveal p-4"
      style={{ ["--i" as string]: Math.min(index, 8) }}
    >
      <div className="flex items-start gap-3">
        {/* Inisial / thumbnail */}
        {entry.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-10 w-10 flex-none rounded-sm border border-line object-cover"
          />
        ) : (
          <span
            className="flex h-10 w-10 flex-none items-center justify-center rounded-sm border border-line-strong text-[15px] text-dim"
            style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}
            aria-hidden
          >
            {letter}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] leading-snug font-medium break-words text-ink" title={heading}>
            {heading}
          </h3>
          <p className="mono mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-mute">
            <span>{formatRelative(entry.time)}</span>
            {entry.author && <span className="text-dim">@{entry.author}</span>}
            <span className="text-accent">{entry.links.length} preset</span>
          </p>
        </div>

        <span
          className={`flex h-8 w-8 flex-none items-center justify-center rounded-sm border transition-colors ${
            entry.fav
              ? "border-accent/50 bg-accent/10 text-accent"
              : "border-line text-mute hover:border-line-strong hover:text-dim"
          }`}
          title={entry.fav ? "Favorit" : "Tandai favorit"}
        >
          <button
            type="button"
            onClick={() => toggleFavHistory(entry.id)}
            aria-pressed={entry.fav}
            aria-label={entry.fav ? "Hapus dari favorit" : "Tandai favorit"}
            className="flex h-full w-full items-center justify-center"
          >
            <Star size={15} fill={entry.fav ? "currentColor" : "none"} />
          </button>
        </span>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          icon={
            <ChevronDown
              size={13}
              className="transition-transform duration-200"
              style={open ? { transform: "rotate(180deg)" } : undefined}
            />
          }
        >
          {open ? "Tutup" : `Lihat (${entry.links.length})`}
        </Button>
        <Button size="sm" variant="ghost" onClick={copyId} icon={<Copy size={13} />}>
          Salin link TikTok
        </Button>
        <a href={entry.id} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          <ExternalLink size={13} aria-hidden />
          <span>Buka video</span>
        </a>
        <Button
          size="sm"
          variant="danger"
          onClick={() => onDelete(entry)}
          icon={<Trash2 size={13} />}
          className="ml-auto"
        >
          Hapus
        </Button>
      </div>

      {open && (
        <div className="mt-4 space-y-3 border-t border-line pt-4 animate-fade-in">
          {entry.links.length ? (
            entry.links.map((url, i) => (
              <PresetCard
                key={url}
                url={url}
                index={i}
                sourceUrl={entry.id}
                sourceTitle={entry.title}
              />
            ))
          ) : (
            <p className="text-[12.5px] text-mute">Tidak ada link preset tersimpan di entri ini.</p>
          )}
        </div>
      )}
    </article>
  );
}
