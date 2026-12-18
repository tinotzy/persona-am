"use client";

import { useCallback, useState } from "react";
import { SearchX, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { FinderForm } from "@/components/finder/finder-form";
import { PresetCard } from "@/components/finder/preset-card";
import { VideoCard } from "@/components/finder/video-card";
import { ErrorState, ResultSkeleton, StatusBadge, EmptyState } from "@/components/ui/feedback";
import { useDataStore } from "@/components/providers/data-store-provider";
import { useReveal } from "@/hooks/use-ui";
import type { FinderResponse, SourceStatus } from "@/types";

function SourceLine({ label, status }: { label: string; status: SourceStatus }) {
  const tone =
    status.state === "ok"
      ? "ok"
      : status.state === "unavailable" || status.state === "timeout"
        ? "warn"
        : "err";
  return (
    <p className="flex flex-wrap items-center gap-2 text-[12.5px] leading-relaxed text-dim">
      <span className="mono text-mute">{label}</span>
      <StatusBadge tone={tone} pulse={status.state === "timeout"}>
        {status.state === "ok" ? "aktif" : status.state === "timeout" ? "timeout" : status.state === "unavailable" ? "tidak tersedia" : "gagal"}
      </StatusBadge>
      <span className="min-w-0 basis-full text-mute sm:basis-auto">{status.message}</span>
    </p>
  );
}

export function FinderClient() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FinderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUrl, setLastUrl] = useState("");
  const { addHistory } = useDataStore();
  const revealRef = useReveal<HTMLDivElement>();

  const runSearch = useCallback(
    async (url: string) => {
      setLastUrl(url);
      setLoading(true);
      setError(null);
      setResult(null);

      try {
        const res = await fetch(`/api/finder?url=${encodeURIComponent(url)}`, {
          headers: { Accept: "application/json" },
        });

        if (res.status === 429) {
          const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
          setError(body?.error?.message ?? "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.");
          return;
        }

        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
          setError(body?.error?.message ?? `Permintaan gagal (kode ${res.status}).`);
          return;
        }

        const data = (await res.json()) as FinderResponse;
        setResult(data);

        // Simpan ke riwayat bila ada preset ditemukan (sesuai pengaturan).
        if (data.presets.length > 0) {
          addHistory({
            id: data.url,
            time: Date.now(),
            title: data.video?.title?.trim() ?? "",
            author: data.video?.author.uniqueId ?? "",
            thumbnail: data.video?.originCover || data.video?.cover || "",
            links: data.presets,
            fav: false,
          });
        }
      } catch {
        setError("Jaringan bermasalah — gagal menghubungi server Persona AM. Periksa koneksi lalu coba lagi.");
      } finally {
        setLoading(false);
      }
    },
    [addHistory],
  );

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  const retry = useCallback(() => {
    if (lastUrl) void runSearch(lastUrl);
  }, [lastUrl, runSearch]);

  const sources = result?.sources;
  const hasVideo = Boolean(result?.video);
  const hasPresets = (result?.presets.length ?? 0) > 0;

  return (
    <div ref={revealRef}>
      <PageHeader
        eyebrow="am finder"
        title="Cari preset dari TikTok"
        description="Tempel link video TikTok — Persona AM memindai caption & layanan preset untuk menemukan link Alight Motion-nya."
      />

      <div className="panel panel-ticks reveal p-5" style={{ ["--i" as string]: 0 }}>
        <FinderForm loading={loading} onSubmit={(url) => void runSearch(url)} onReset={reset} />
      </div>

      {/* Status loading */}
      {loading && (
        <div className="mt-6">
          <p className="mono mb-4 flex items-center gap-2 text-[12px] tracking-wide text-dim">
            <StatusBadge tone="wait" pulse>
              memindai…
            </StatusBadge>
            <span className="text-mute">Menghubungi layanan info video & pencari preset</span>
          </p>
          <ResultSkeleton />
        </div>
      )}

      {/* Error fatal */}
      {!loading && error && (
        <div className="mt-6">
          <ErrorState title="Pencarian gagal" description={error} onRetry={lastUrl ? retry : undefined} />
        </div>
      )}

      {/* Hasil */}
      {!loading && !error && result && (
        <div className="mt-6 space-y-4">
          {/* Status per sumber — jujur, tanpa hasil palsu */}
          <div className="panel space-y-3 p-4">
            <p className="mono text-[11px] tracking-[0.16em] text-mute uppercase">Status layanan</p>
            <SourceLine label="Info video (tikwm)" status={sources!.video} />
            <SourceLine label="Pencari preset (nexadev)" status={sources!.preset} />
          </div>

          {hasVideo && result.video && <VideoCard video={result.video} />}

          {hasPresets ? (
            <section aria-label="Hasil preset">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="display text-base">
                  {result.presets.length} link preset ditemukan
                </h2>
                <StatusBadge tone="ok">selesai</StatusBadge>
              </div>
              <div className="grid gap-3">
                {result.presets.map((url, i) => (
                  <PresetCard
                    key={url}
                    url={url}
                    index={i}
                    sourceUrl={result.url}
                    sourceTitle={result.video?.title ?? ""}
                  />
                ))}
              </div>
            </section>
          ) : (
            <EmptyState
              icon={<SearchX size={20} />}
              title="Preset tidak ditemukan"
              description={
                sources?.preset.state === "ok"
                  ? "Video ini tidak memiliki link preset Alight Motion yang terdeteksi di caption. Coba video lain, atau cek komentar video secara manual."
                  : "Layanan pencari preset sedang tidak tersedia, dan caption video tidak memuat link preset. Coba lagi beberapa saat."
              }
            />
          )}

          {sources && (sources.video.state !== "ok" || sources.preset.state !== "ok") && (
            <p className="panel flex items-start gap-3 border-warn/25 p-4 text-[12.5px] leading-relaxed text-dim">
              <ShieldAlert size={16} className="mt-0.5 flex-none text-warn" aria-hidden />
              <span>
                Sebagian layanan pihak ketiga tidak merespons. Hasil di atas hanya menampilkan data
                yang benar-benar diterima — tanpa data simulasi. Gunakan tombol coba lagi bila perlu.
              </span>
            </p>
          )}
        </div>
      )}

      {/* Empty awal */}
      {!loading && !error && !result && (
        <div className="mt-6">
          <EmptyState
            icon={<SearchX size={20} />}
            title="Belum ada pencarian"
            description="Masukkan link video TikTok untuk mulai mencari preset Alight Motion. Hasil akan muncul di sini."
          />
        </div>
      )}

      {/* Catatan hak cipta */}
      <p className="mt-8 text-[11.5px] leading-relaxed text-mute">
        Catatan: unduh atau gunakan konten hanya bila kamu memiliki izin dari pemiliknya.
        Hormati hak cipta pembuat video dan ketentuan platform.
      </p>
    </div>
  );
}
