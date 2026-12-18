import type { Metadata } from "next";
import { DownloaderClient } from "@/components/downloader/downloader-client";

export const metadata: Metadata = {
  title: "Downloader — Video & audio TikTok",
  description:
    "Ambil info video TikTok, pratinjau, lalu unduh video atau audio. Gunakan hanya konten yang berizin.",
};

export default function DownloaderPage() {
  return <DownloaderClient />;
}
