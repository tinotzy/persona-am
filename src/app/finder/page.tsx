import type { Metadata } from "next";
import { FinderClient } from "@/components/finder/finder-client";

export const metadata: Metadata = {
  title: "AM Finder — Cari preset dari TikTok",
  description:
    "Tempel link video TikTok untuk menemukan link preset Alight Motion. Validasi ketat, hasil rapi, riwayat tersimpan lokal.",
};

export default function FinderPage() {
  return <FinderClient />;
}
