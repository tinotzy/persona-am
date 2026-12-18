import type { Metadata } from "next";
import { LibraryClient } from "@/components/library/library-client";

export const metadata: Metadata = {
  title: "Favorites — Preset & riwayat favorit",
  description: "Halaman khusus preset favorit dan riwayat pencarian berbintang.",
};

export default function FavoritesPage() {
  return <LibraryClient mode="favorites" />;
}
