import type { Metadata } from "next";
import { ActivityClient } from "@/components/activity/activity-client";

export const metadata: Metadata = {
  title: "Activity — Riwayat pencarian",
  description:
    "Riwayat pencarian preset Alight Motion: judul video, link TikTok, link preset, waktu, dan favorit. Tersimpan lokal di perangkat.",
};

export default function ActivityPage() {
  return <ActivityClient />;
}
