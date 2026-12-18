"use client";

import { formatBytes, formatCount, formatDuration } from "@/lib/format";
import { Download, Music, User } from "lucide-react";
import type { TikTokVideo } from "@/types";

interface VideoCardProps {
  video: TikTokVideo;
  /** Sembunyikan opsi unduhan (finder menampilkan tombol via aksi). */
  showDownloadHint?: boolean;
}

/**
 * Kartu info video TikTok: thumbnail, judul, pembuat, durasi, statistik.
 */
export function VideoCard({ video, showDownloadHint = false }: VideoCardProps) {
  const hasPreview = Boolean(video.play);
  const title = video.title.trim() || "Video tanpa judul";

  return (
    <section className="panel panel-ticks animate-rise-in overflow-hidden" aria-label="Info video">
      <div className="sm:flex">
        {/* Thumbnail / preview */}
        <div className="relative aspect-video w-full flex-none overflow-hidden border-b border-line bg-black sm:aspect-square sm:w-56 sm:border-r sm:border-b-0">
          {hasPreview ? (
            <video
              className="h-full w-full object-cover"
              src={video.play}
              poster={video.originCover || video.cover || undefined}
              controls
              playsInline
              preload="metadata"
            />
          ) : video.originCover || video.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={video.originCover || video.cover}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-mute">
              <Music size={22} aria-hidden />
            </div>
          )}
          {video.duration > 0 && (
            <span className="mono absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] text-ink">
              {formatDuration(video.duration)}
            </span>
          )}
        </div>

        {/* Detail */}
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <p className="mono text-[11px] tracking-[0.14em] text-mute uppercase">Video TikTok</p>
          <h2 className="mt-1.5 text-[15px] leading-snug font-medium break-words text-ink">{title}</h2>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-dim">
            {(video.author.uniqueId || video.author.nickname) && (
              <span className="inline-flex items-center gap-1.5">
                <User size={13} className="text-mute" aria-hidden />
                <span className="mono">@{video.author.uniqueId || video.author.nickname}</span>
              </span>
            )}
            {video.size > 0 && <span className="mono text-mute">{formatBytes(video.size)}</span>}
          </div>

          {video.stats && (
            <dl className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-line pt-3 text-[12px]">
              <div className="flex items-baseline gap-1.5">
                <dt className="text-mute">Putar</dt>
                <dd className="mono text-dim">{formatCount(video.stats.plays)}</dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="text-mute">Suka</dt>
                <dd className="mono text-dim">{formatCount(video.stats.likes)}</dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt className="text-mute">Komentar</dt>
                <dd className="mono text-dim">{formatCount(video.stats.comments)}</dd>
              </div>
            </dl>
          )}

          {showDownloadHint && video.play && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[12px] text-mute">
              <Download size={12} aria-hidden />
              Opsi unduhan tersedia di bawah.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
