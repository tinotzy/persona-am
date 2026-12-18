"use client";

import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, Copy, Star, Trash2, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { EmptyState, ListSkeleton } from "@/components/ui/feedback";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useDataStore } from "@/components/providers/data-store-provider";
import { useToast } from "@/components/providers/toast-provider";
import { useDebounced, useReveal } from "@/hooks/use-ui";
import { copyText, formatRelative, truncate } from "@/lib/format";
import { filterLibrary } from "@/lib/store-logic";

interface LibraryClientProps {
  mode?: "library" | "favorites";
}

/**
 * Preset Library (semua preset tersimpan) & Favorites (preset + riwayat favorit).
 * mode="favorites" → hanya item berbintang.
 */
export function LibraryClient({ mode = "library" }: LibraryClientProps) {
  const { library, history, hydrated, removePreset, toggleFavPreset, toggleFavHistory, deleteHistory, clearLibrary } =
    useDataStore();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [pendingDelete, setPendingDelete] = useState<
    { type: "preset" | "history" | "clear"; id: string } | null
  >(null);
  const revealRef = useReveal<HTMLDivElement>();
  const debounced = useDebounced(query, 150);

  const favOnly = mode === "favorites";
  const items = useMemo(
    () => filterLibrary(library, debounced, favOnly),
    [library, debounced, favOnly],
  );
  const favHistory = useMemo(
    () =>
      history.filter(
        (h) => h.fav && (debounced ? `${h.title} ${h.id}`.toLowerCase().includes(debounced.toLowerCase()) : true),
      ),
    [history, debounced],
  );

  const isLibraryMode = mode === "library";

  return (
    <div ref={revealRef}>
      <PageHeader
        eyebrow={isLibraryMode ? "preset library" : "favorites"}
        title={isLibraryMode ? "Preset Library" : "Favorit"}
        description={
          isLibraryMode
            ? "Kumpulan preset yang pernah kamu simpan dari hasil pencarian — tersimpan lokal di perangkat ini."
            : "Preset berbintang dan riwayat favoritmu, terkumpul di satu tempat."
        }
        action={
          isLibraryMode && library.length > 0 ? (
            <Button
              size="sm"
              variant="danger"
              icon={<Trash2 size={13} />}
              onClick={() => setPendingDelete({ type: "clear", id: "clear" })}
            >
              Kosongkan
            </Button>
          ) : undefined
        }
      />

      {isLibraryMode && (
        <div className="panel mb-5 p-4">
          <div className="relative">
            <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-mute" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari preset atau judul video…"
              aria-label="Cari preset library"
              className="input py-3 pl-9 text-[15px]"
            />
          </div>
          <p className="mono mt-3 text-[11.5px] text-mute">
            {items.length}/{library.length} preset tersimpan
          </p>
        </div>
      )}

      {!hydrated ? (
        <ListSkeleton rows={3} />
      ) : items.length === 0 && (isLibraryMode || favHistory.length === 0) ? (
        <EmptyState
          icon={<Bookmark size={20} />}
          title={isLibraryMode ? "Library masih kosong" : "Belum ada favorit"}
          description={
            isLibraryMode
              ? "Tekan “Simpan” pada kartu preset di hasil pencarian untuk mengumpulkannya di sini."
              : "Tandai preset dengan bintang di library, atau riwayat pencarian di halaman Activity."
          }
          action={
            <a href="/finder" className="btn btn-accent btn-sm">
              Cari preset
            </a>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, i) => (
            <article
              key={item.id}
              className="panel panel-hover animate-rise-in reveal p-4"
              style={{ ["--i" as string]: Math.min(i, 8) }}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 flex-none items-center justify-center rounded-sm border ${
                    item.fav ? "border-accent/50 bg-accent/10 text-accent" : "border-line-strong text-mute"
                  }`}
                  aria-hidden
                >
                  <BookmarkCheck size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="mono break-all text-[12.5px] leading-relaxed text-dim" title={item.id}>
                    {truncate(item.id, 76)}
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-mute">
                    <span>disimpan {formatRelative(item.savedAt)}</span>
                    {item.sourceTitle && (
                      <span className="max-w-[220px] truncate text-dim" title={item.sourceTitle}>
                        dari: {truncate(item.sourceTitle, 42)}
                      </span>
                    )}
                  </p>
                </div>
                <span
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-sm border transition-colors"
                  style={{
                    borderColor: item.fav ? "rgb(198 242 78 / 0.5)" : "",
                    background: item.fav ? "rgb(198 242 78 / 0.1)" : "",
                    color: item.fav ? "var(--color-accent)" : "",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleFavPreset(item.id)}
                    aria-pressed={item.fav}
                    aria-label={item.fav ? "Hapus dari favorit" : "Tandai favorit"}
                    className="flex h-full w-full items-center justify-center text-current transition-colors"
                    style={!item.fav ? { color: "var(--color-mute)" } : undefined}
                  >
                    <Star size={15} fill={item.fav ? "currentColor" : "none"} />
                  </button>
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <a href={item.id} target="_blank" rel="noopener noreferrer" className="btn btn-accent btn-sm">
                  <ExternalLink size={13} aria-hidden />
                  <span>Buka preset</span>
                </a>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Copy size={13} />}
                  onClick={async () => {
                    const ok = await copyText(item.id);
                    toast[ok ? "success" : "error"](ok ? "Link preset tersalin." : "Gagal menyalin link.");
                  }}
                >
                  Salin
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<Trash2 size={13} />}
                  onClick={() => setPendingDelete({ type: "preset", id: item.id })}
                  className="ml-auto"
                >
                  Hapus
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Favorit riwayat (khusus halaman favorites) */}
      {!isLibraryMode && favHistory.length > 0 && (
        <section className="mt-8" aria-label="Riwayat favorit">
          <h2 className="display mb-3 text-base">Riwayat favorit</h2>
          <div className="space-y-3">
            {favHistory.map((entry, i) => (
              <article
                key={entry.id}
                className="panel panel-hover animate-rise-in reveal p-4"
                style={{ ["--i" as string]: Math.min(i, 8) }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13.5px] leading-snug font-medium break-words text-ink">
                      {entry.title || entry.id}
                    </p>
                    <p className="mono mt-1 flex flex-wrap gap-x-3 text-[11.5px] text-mute">
                      <span>{entry.links.length} preset</span>
                      {entry.author && <span className="text-dim">@{entry.author}</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavHistory(entry.id)}
                    aria-label="Hapus dari favorit"
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-sm border border-accent/50 bg-accent/10 text-accent"
                  >
                    <Star size={15} fill="currentColor" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={entry.id} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    <ExternalLink size={13} aria-hidden />
                    <span>Buka video</span>
                  </a>
                  <a href="/activity" className="btn btn-ghost btn-sm">
                    Lihat di Activity
                  </a>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setPendingDelete({ type: "history", id: entry.id })}
                    className="ml-auto"
                  >
                    Hapus
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.type === "clear"
            ? "Kosongkan library?"
            : pendingDelete?.type === "history"
              ? "Hapus riwayat ini?"
              : "Hapus preset ini?"
        }
        description={
          pendingDelete?.type === "clear"
            ? `Seluruh ${library.length} preset tersimpan akan dihapus dari perangkat ini.`
            : pendingDelete?.type === "history"
              ? "Entri riwayat ini akan dihapus dari perangkat ini."
              : "Preset akan dihapus dari library perangkat ini."
        }
        confirmLabel={pendingDelete?.type === "clear" ? "Kosongkan" : "Hapus"}
        onConfirm={() => {
          if (!pendingDelete) return;
          if (pendingDelete.type === "clear") clearLibrary();
          else if (pendingDelete.type === "history") deleteHistory(pendingDelete.id);
          else {
            removePreset(pendingDelete.id);
            toast.info("Preset dihapus dari library.");
          }
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
