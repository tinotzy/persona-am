import type { Metadata } from "next";
import { LibraryClient } from "@/components/library/library-client";

export const metadata: Metadata = {
  title: "Preset Library",
  description: "Kumpulan preset Alight Motion yang pernah disimpan dari hasil pencarian.",
};

export default function LibraryPage() {
  return <LibraryClient mode="library" />;
}
