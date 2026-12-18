"use client";

import { useMemo, useState } from "react";
import { Clock, Search, Star, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { EmptyState, ListSkeleton } from "@/components/ui/feedback";
import { ConfirmDialog } from "@/components/ui/dialog";
import { HistoryItem } from "@/components/activity/history-item";
import { useDataStore } from "@/components/providers/data-store-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { useDebounced, useReveal } from "@/hooks/use-ui";
import { filterHistory } from "@/lib/store-logic";
import type { HistoryEntry } from "@/types";

export function ActivityClient() {
  const { history, hydrated, deleteHistory, clearHistory } = useDataStore();
  const { settings } = useSettings();
  const [query, setQuery] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<HistoryEntry | null>(null);
  const revealRef = useReveal<HTMLDivElement>();
  const debounced = useDebounced(query, 150);

  const filtered = useMemo(
    () => filterHistory(history, debounced, favOnly),
    [history, debounced, favOnly],
  );

  return (
    <div ref={revealRef}>
      <PageHeader
        eyebrow="activity"
        title="Riwayat pencarian"
        description="Disimpan hanya di browser perangkat ini — tanpa akun, tanpa server."
        action={
          history.length > 0 ? (
            <Button
              size="sm"
              variant="danger"
              icon={<Trash2 size={13} />}
              onClick={() => setConfirmWipe(true)}
            >
              Hapus semua
            </Button>
          ) : undefined
        }
      />

      {/* Filter */}
      <div className="panel mb-5 p-4">
        <div className="relative">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-mute" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, akun, atau link…"
            aria-label="Cari riwayat pencarian"
            className="input py-3 pl-9 text-[15px]"
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Button
            size="sm"
            variant={favOnly ? "accent" : "ghost"}
            icon={<Star size={13} fill={favOnly ? "currentColor" : "none"} />}
            onClick={() => setFavOnly((v) => !v)}
            aria-pressed={favOnly}
          >
            {favOnly ? "Favorit saja" : "Semua entri"}
          </Button>
          <p className="mono text-[11.5px] text-mute">
            {filtered.length}/{history.length} entri
            {settings.limitHistory && history.length >= 20 ? " · batas 20 aktif" : ""}
          </p>
        </div>
      </div>

      {/* Daftar */}
      {!hydrated ? (
        <ListSkeleton rows={3} />
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((entry, i) => (
            <HistoryItem key={entry.id} entry={entry} index={i} onDelete={setPendingDelete} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={favOnly ? <Star size={20} /> : <Clock size={20} />}
          title={history.length === 0 ? "Riwayat masih kosong" : "Tidak ada yang cocok"}
          description={
            history.length === 0
              ? "Pencarian preset yang berhasil akan muncul di sini. Mulai dari halaman AM Finder."
              : favOnly
                ? "Belum ada entri favorit. Tandai riwayat dengan ikon bintang untuk mengumpulkannya."
                : "Coba kata kunci lain untuk mencari di riwayatmu."
          }
          action={
            history.length === 0 ? (
              <a href="/finder" className="btn btn-accent btn-sm">
                Buka AM Finder
              </a>
            ) : undefined
          }
        />
      )}

      <ConfirmDialog
        open={confirmWipe}
        title="Hapus semua riwayat?"
        description={`Seluruh ${history.length} entri pencarian — termasuk favorit — akan dihapus dari perangkat ini. Tindakan tidak dapat dibatalkan.`}
        confirmLabel="Hapus semua"
        onConfirm={() => {
          setConfirmWipe(false);
          clearHistory();
        }}
        onCancel={() => setConfirmWipe(false)}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Hapus entri ini?"
        description={pendingDelete ? `“${pendingDelete.title || pendingDelete.id}” akan dihapus dari riwayat.` : undefined}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (pendingDelete) deleteHistory(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
