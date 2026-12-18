/**
 * Tipe inti Persona AM.
 */

/* ------------------------------------------------------------------ */
/* Pengaturan                                                         */
/* ------------------------------------------------------------------ */

export interface Settings {
  /** Simpan riwayat pencarian preset ke perangkat. */
  saveHistory: boolean;
  /** Batasi riwayat maksimal 20 entri (favorit tidak pernah terpotong). */
  limitHistory: boolean;
  /** Matikan animasi & transisi. */
  calm: boolean;
}

/* ------------------------------------------------------------------ */
/* Riwayat & library                                                   */
/* ------------------------------------------------------------------ */

export interface HistoryEntry {
  /** URL TikTok (id unik pencarian). */
  id: string;
  /** Waktu pencarian (epoch ms). */
  time: number;
  /** Judul video jika diketahui. */
  title: string;
  /** Username pembuat (@handle) jika diketahui. */
  author: string;
  /** Cover/thumbnail video jika tersedia. */
  thumbnail: string;
  /** Link preset yang ditemukan. */
  links: string[];
  /** Ditandai favorit. */
  fav: boolean;
}

export interface LibraryItem {
  /** URL preset (id unik). */
  id: string;
  /** Waktu disimpan (epoch ms). */
  savedAt: number;
  /** URL TikTok sumber (jika ada). */
  sourceUrl: string;
  /** Judul video sumber (jika ada). */
  sourceTitle: string;
  /** Ditandai favorit. */
  fav: boolean;
}

/* ------------------------------------------------------------------ */
/* Data upstream                                                       */
/* ------------------------------------------------------------------ */

export interface VideoAuthor {
  uniqueId: string;
  nickname: string;
  avatar: string;
}

export interface VideoStats {
  plays: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface TikTokVideo {
  id: string;
  title: string;
  author: VideoAuthor;
  cover: string;
  originCover: string;
  duration: number;
  /** URL video tanpa watermark (dari upstream). */
  play: string;
  /** URL video dengan watermark (jika tersedia). */
  wmplay: string;
  /** URL audio (jika tersedia). */
  music: string;
  /** Judul audio. */
  musicTitle: string;
  /** Ukuran video dalam byte (jika diketahui). */
  size: number;
  /** Waktu pembuatan (epoch detik). */
  createTime: number;
  stats: VideoStats | null;
}

/** Status hasil panggilan satu layanan upstream. */
export type SourceState = "ok" | "error" | "unavailable" | "timeout";

export interface SourceStatus {
  state: SourceState;
  /** Pesan singkat untuk pengguna (bahasa Indonesia). */
  message: string;
}

/* ------------------------------------------------------------------ */
/* Respons API                                                         */
/* ------------------------------------------------------------------ */

export interface FinderResponse {
  ok: boolean;
  /** URL TikTok ternormalisasi yang diproses. */
  url: string;
  video: TikTokVideo | null;
  /** Link preset terverifikasi (hanya host yang diizinkan). */
  presets: string[];
  sources: {
    video: SourceStatus;
    preset: SourceStatus;
  };
  error?: {
    code:
      | "invalid_url"
      | "rate_limited"
      | "upstream_failed"
      | "bad_request"
      | "internal";
    message: string;
  };
}

export interface VideoResponse {
  ok: boolean;
  url: string;
  video: TikTokVideo | null;
  source: SourceStatus;
  error?: {
    code: "invalid_url" | "rate_limited" | "upstream_failed" | "bad_request" | "internal";
    message: string;
  };
}

export interface DownloadMetaResponse {
  ok: boolean;
  contentType: string;
  contentLength: number | null;
  fileName: string;
  error?: {
    code: "invalid_url" | "rate_limited" | "upstream_failed" | "bad_request" | "internal";
    message: string;
  };
}
