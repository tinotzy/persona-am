import { PRESET_SERVICE_API, upstreamTimeoutMs } from "@/lib/constants";
import { fetchText } from "@/lib/api/fetch";
import { extractPresetUrls } from "@/lib/validation";
import type { SourceStatus } from "@/types";

export interface PresetOutcome {
  presets: string[];
  source: SourceStatus;
}

/**
 * Adapter layanan pencari preset (nexadev /api/ampreset) — terisolasi.
 *
 * Endpoint ini berasal dari file referensi dan ketersediaannya tidak bisa
 * dijamin. Kegagalan apa pun dipetakan ke status jujur ("unavailable"/"timeout"/
 * "error") — tidak pernah menghasilkan hasil palsu.
 *
 * Respons bisa berupa JSON, teks, atau HTML; karena itu ekstraksi preset
 * dilakukan pada teks mentah dan diverifikasi ke allowlist host.
 */
export async function fetchPresetLinks(tiktokUrl: string): Promise<PresetOutcome> {
  const target = `${PRESET_SERVICE_API}?url=${encodeURIComponent(tiktokUrl)}`;
  const res = await fetchText(target, upstreamTimeoutMs(), {
    headers: { Accept: "application/json, text/plain, */*" },
  });

  if (!res.ok || typeof res.text !== "string") {
    if (res.failure === "timeout") {
      return {
        presets: [],
        source: {
          state: "timeout",
          message: "Layanan pencari preset lambat merespons (timeout). Coba lagi beberapa saat.",
        },
      };
    }
    if (res.failure === "http" && res.status === 404) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: "Layanan pencari preset tidak tersedia saat ini (endpoint 404).",
        },
      };
    }
    if (res.failure === "http" && res.status && res.status >= 500) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: `Layanan pencari preset sedang bermasalah (server ${res.status}).`,
        },
      };
    }
    if (res.failure === "http" && res.status === 429) {
      return {
        presets: [],
        source: {
          state: "unavailable",
          message: "Layanan pencari preset sedang membatasi permintaan (429).",
        },
      };
    }
    return {
      presets: [],
      source: { state: "error", message: "Layanan pencari preset tidak bisa dihubungi." },
    };
  }

  const presets = extractPresetUrls(res.text);
  return {
    presets,
    source: {
      state: "ok",
      message: presets.length
        ? `Layanan preset merespons (${presets.length} link ditemukan).`
        : "Layanan preset merespons, tetapi tidak ada link preset di video ini.",
    },
  };
}
