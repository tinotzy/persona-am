"use client";

import { useCallback, useState } from "react";
import { Download, FileAudio, FileVideo, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { FinderForm } from "@/components/finder/finder-form";
import { VideoCard } from "@/components/finder/video-card";
import { Button } from "@/components/ui/button";
import { ErrorState, ResultSkeleton, StatusBadge, EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/providers/toast-provider";
import { useReveal } from "@/hooks/use-ui";
import type { VideoResponse } from "@/types";

type DownloadingKind = "video" | "audio" | null;

/**
 * Unduh berkas lewat proxy server-side Persona AM (/api/download).
 * Jika fetch gagal, fallback ke tautan langsung (buka berkas).
 */
async function downloadViaProxy(url: string, kind: "video" | "audio"): Promise<"done" | "failed"> {
  try {
    const res = await fetch(`/api/download?url=${encodeURIComponent(url)}&type=${kind}`);
    if (!res.ok) return "failed";
    const blob = await res.blob();
    if (!blob.size) return "failed";
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const ext = kind === "audio" ? "mp3" : "mp4";
    a.href = objectUrl;
    a.download = `persona-am-${kind}-${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    return "done";
  } catch {
    return "failed";
  }
}

export function DownloaderClient() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VideoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUrl, setLastUrl] = useState("");
  const [downloading, setDownloading] = useState<DownloadingKind>(null);
  const toast = useToast();
  const revealRef = useReveal<HTMLDivElement>();

  const runFetch = useCallback(
    async (url: string) => {
      setLastUrl(url);
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const res = await fetch(`/api/video?url=${encodeURIComponent(url)}`, {
          headers: { Accept: "application/json" },
        });
        const body = (await res.json().catch(() => null)) as VideoResponse | null;
        if (!res.ok || !body?.ok || !body.video) {
          setError(body?.error?.message ?? `Gagal mengambil info video (kode ${res.status}).`);
          return;
        }
        setResult(body);
      } catch {
        setError("Jaringan bermasalah — gagal menghubungi server Persona AM. Coba lagi.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const handleDownload = useCallback(
    async (kind: "video" | "audio", mediaUrl: string) => {
      setDownloading(kind);
      try {
        const outcome = await downloadViaProxy(mediaUrl, kind);
        if (outcome === "done") {
          toast.success(kind === "audio" ? "Audio sedang diunduh." : "Video sedang diunduh.");
        } else {
          // Fallback: buka berkas langsung (bila proxy diblokir sumber).
          const ext = kind === "audio" ? "mp3" : "mp4";
          const a = document.createElement("a");
          a.href = mediaUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.download = `persona-am-${kind}-${Date.now()}.${ext}`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          toast.info("Proxy unduhan gagal — berkas dibuka langsung dari sumber.");
        }
      } finally {
        setDownloading(null);
      }
    },
    [toast],
  );

  const video = result?.video ?? null;

  return (
    <div ref={revealRef}>
      <PageHeader
        eyebrow="downloader"
        title="Video & audio downloader"
        description="Ambil info video TikTok, pratinjau, lalu unduh video (MP4) atau audio (MP3) lewat proxy aman Persona AM."
      />

      <div className="panel panel-ticks reveal p-5" style={{ ["--i" as string]: 0 }}>
        <FinderForm loading={loading} onSubmit={(url) => void runFetch(url)} onReset={() => setResult(null)} />
      </div>

      {loading && (
        <div className="mt-6">
          <ResultSkeleton />
        </div>
      )}

      {!loading && error && (
        <div className="mt-6">
          <ErrorState title="Gagal mengambil video" description={error} onRetry={lastUrl ? () => void runFetch(lastUrl) : undefined} />
        </div>
      )}

      {!loading && !error && result && video && (
        <div className="mt-6 space-y-4">
          <div className="panel flex flex-wrap items-center gap-3 p-4">
            <span className="mono text-[11px] tracking-[0.16em] text-mute uppercase">Sumber</span>
            <StatusBadge tone={result.source.state === "ok" ? "ok" : "warn"} pulse={result.source.state === "timeout"}>
              {result.source.state === "ok" ? "info video diterima" : result.source.state}
            </StatusBadge>
            <span className="w-full text-[12.5px] text-mute sm:w-auto">{result.source.message}</span>
          </div>

          <VideoCard video={video} />

          <section className="panel panel-ticks p-5" aria-label="Opsi unduhan">
            <p className="mono mb-4 text-[11px] tracking-[0.16em] text-mute uppercase">Pilih format</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {video.play ? (
                <Button
                  variant="accent"
                  block
                  size="lg"
                  loading={downloading === "video"}
                  disabled={downloading !== null}
                  icon={<FileVideo size={16} />}
                  onClick={() => void handleDownload("video", video.play)}
                >
                  {downloading === "video" ? "Mengunduh…" : "Download video"}
                </Button>
              ) : (
                <p className="text-[12.5px] text-mute">URL video tidak tersedia dari sumber.</p>
              )}
              {video.music ? (
                <Button
                  variant="solid"
                  block
                  size="lg"
                  loading={downloading === "audio"}
                  disabled={downloading !== null}
                  icon={<FileAudio size={16} />}
                  onClick={() => void handleDownload("audio", video.music)}
                >
                  {downloading === "audio" ? "Mengunduh…" : "Download audio"}
                </Button>
              ) : (
                <p className="text-[12.5px] text-mute">URL audio tidak tersedia dari sumber.</p>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2.5 border-t border-line pt-4 text-[11.5px] leading-relaxed text-mute">
              <ShieldAlert size={14} className="mt-0.5 flex-none text-warn" aria-hidden />
              <span>
                Unduh hanya konten yang kamu miliki izin untuk digunakan. Hormati hak cipta pembuat
                dan ketentuan platform. Proxy membatasi host media resmi (tikwm/tiktokcdn) dan
                membatasi ukuran berkas hingga 200 MB.
              </span>
            </p>
          </section>
        </div>
      )}

      {!loading && !error && !result && (
        <div className="mt-6">
          <EmptyState
            icon={<Download size={20} />}
            title="Belum ada video diproses"
            description="Tempel link video TikTok lalu tekan tombol aksi untuk mengambil info media-nya."
          />
        </div>
      )}
    </div>
  );
}
