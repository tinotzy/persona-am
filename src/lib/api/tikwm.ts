import { TIKWM_API, upstreamTimeoutMs } from "@/lib/constants";
import { fetchJson } from "@/lib/api/fetch";
import type { SourceStatus, TikTokVideo } from "@/types";

/** Bentuk mentah respons tikwm.com (diverifikasi 2026-12). */
interface TikwmRaw {
  code?: number;
  msg?: string;
  data?: {
    id?: string;
    title?: string;
    cover?: string;
    origin_cover?: string;
    duration?: number;
    play?: string;
    wmplay?: string;
    music?: string;
    music_info?: { title?: string };
    size?: number;
    author?: {
      id?: string;
      unique_id?: string;
      nickname?: string;
      avatar?: string;
    };
    create_time?: number;
    play_count?: number;
    digg_count?: number;
    comment_count?: number;
    share_count?: number;
  };
}

export function mapTikwmData(raw: TikwmRaw): TikTokVideo | null {
  const d = raw.data;
  if (!d || typeof d.id !== "string" || !d.id) return null;
  return {
    id: d.id,
    title: typeof d.title === "string" ? d.title : "",
    author: {
      uniqueId: d.author?.unique_id ?? "",
      nickname: d.author?.nickname ?? "",
      avatar: d.author?.avatar ?? "",
    },
    cover: d.cover ?? d.origin_cover ?? "",
    originCover: d.origin_cover ?? d.cover ?? "",
    duration: typeof d.duration === "number" ? d.duration : 0,
    play: d.play ?? "",
    wmplay: d.wmplay ?? "",
    music: d.music ?? "",
    musicTitle: d.music_info?.title ?? "",
    size: typeof d.size === "number" ? d.size : 0,
    createTime: typeof d.create_time === "number" ? d.create_time : 0,
    stats:
      typeof d.play_count === "number"
        ? {
            plays: d.play_count,
            likes: d.digg_count ?? 0,
            comments: d.comment_count ?? 0,
            shares: d.share_count ?? 0,
          }
        : null,
  };
}

export interface TikwmOutcome {
  video: TikTokVideo | null;
  source: SourceStatus;
}

/**
 * Ambil info video TikTok lewat tikwm.com (dipanggil server-side saja).
 */
export async function fetchTikTokInfo(tiktokUrl: string): Promise<TikwmOutcome> {
  const target = `${TIKWM_API}?url=${encodeURIComponent(tiktokUrl)}`;
  const res = await fetchJson<TikwmRaw>(target, upstreamTimeoutMs());

  if (!res.ok || !res.data) {
    if (res.failure === "timeout") {
      return {
        video: null,
        source: { state: "timeout", message: "Layanan info video tidak merespons (timeout)." },
      };
    }
    if (res.failure === "http" && res.status === 429) {
      return {
        video: null,
        source: { state: "unavailable", message: "Layanan info video sedang membatasi permintaan (429)." },
      };
    }
    if (res.failure === "http" && res.status && res.status >= 500) {
      return {
        video: null,
        source: { state: "unavailable", message: "Layanan info video sedang bermasalah (server " + res.status + ")." },
      };
    }
    return {
      video: null,
      source: { state: "error", message: "Layanan info video tidak bisa dihubungi." },
    };
  }

  if (res.data.code !== 0 || !res.data.data) {
    const msg = typeof res.data.msg === "string" ? res.data.msg : "";
    return {
      video: null,
      source: {
        state: "error",
        message: msg
          ? `Info video tidak tersedia: ${msg}`
          : "Info video tidak tersedia untuk link ini (video mungkin dihapus atau privat).",
      },
    };
  }

  const video = mapTikwmData(res.data);
  if (!video) {
    return {
      video: null,
      source: { state: "error", message: "Respons info video tidak lengkap." },
    };
  }
  return { video, source: { state: "ok", message: "Info video diterima." } };
}
