import type { Metadata } from "next";
import { Clipboard, Compass, Download, ShieldCheck, Star, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";

export const metadata: Metadata = {
  title: "Panduan penggunaan",
  description: "Cara memakai Persona AM: mencari preset, mengunduh media, riwayat, favorit, dan privasi.",
};

const GUIDES = [
  {
    icon: Compass,
    step: "01",
    title: "Cari preset dari TikTok",
    body: "Di TikTok, tekan Bagikan lalu Salin link. Buka AM Finder, tekan Tempel, lalu Cari Preset. Tekan Buka preset untuk membuka di aplikasi, atau Salin link untuk menyimpannya.",
  },
  {
    icon: Download,
    step: "02",
    title: "Unduh video atau audio",
    body: "Buka halaman Downloader, tempel link video yang sama, lalu pilih Download video (MP4) atau Download audio (MP3). Unduh hanya konten yang kamu punya izin untuk menggunakannya.",
  },
  {
    icon: Star,
    step: "03",
    title: "Favorit & preset library",
    body: "Tandai riwayat dengan bintang di Activity, dan tekan Simpan pada kartu preset untuk memasukkannya ke Preset Library. Keduanya tersimpan lokal di perangkatmu.",
  },
  {
    icon: Clipboard,
    step: "04",
    title: "Kelola riwayat",
    body: "Di Activity, gunakan kolom pencarian, filter favorit, hapus satu entri, atau hapus semua (dengan konfirmasi). Batas 20 riwayat tidak akan memotong entri favorit.",
  },
  {
    icon: Trash2,
    step: "05",
    title: "Bersihkan data lokal",
    body: "Semua data tersimpan di browser perangkat ini. Buka Pengaturan untuk menghapus riwayat/library atau mengembalikan preferensi ke default.",
  },
  {
    icon: ShieldCheck,
    step: "06",
    title: "Privasi & keamanan",
    body: "Persona AM tidak pernah meminta akun atau password. Riwayat tidak pernah diunggah ke server. Magic link hanya dipakai di fitur aktivasi Premium — kamu menempelnya sendiri, tidak dicatat ke log, dan hanya dikirim ke layanan aktivasi via HTTPS.",
  },
];

export default function GuidePage() {
  return (
    <div>
      <PageHeader
        eyebrow="panduan"
        title="Cara pakai Persona AM"
        description="Enam langkah singkat untuk memakai seluruh fitur — dari pencarian preset hingga privasi."
      />

      <ol className="grid gap-3 sm:grid-cols-2">
        {GUIDES.map((g, i) => {
          const Icon = g.icon;
          return (
            <li key={g.title} className="panel panel-hover reveal list-none p-5" style={{ ["--i" as string]: i }}>
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-line-strong text-accent">
                  <Icon size={16} aria-hidden />
                </span>
                <span className="mono text-[11px] tracking-[0.2em] text-mute">{g.step}</span>
              </div>
              <h2 className="text-[14.5px] font-semibold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                {g.title}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-dim">{g.body}</p>
            </li>
          );
        })}
      </ol>

      <section className="panel panel-ticks mt-5 reveal p-5">
        <p className="mono mb-3 text-[11px] tracking-[0.16em] text-mute uppercase">Catatan layanan</p>
        <p className="text-[13px] leading-relaxed text-dim">
          Pencarian preset & info video bergantung pada layanan pihak ketiga (tikwm untuk info
          video, nexadev untuk pemindaian preset). Bila layanan itu mati atau lambat, Persona AM
          menampilkan status jujur — bukan hasil palsu. Coba lagi beberapa saat bila terjadi
          gangguan.
        </p>
      </section>
    </div>
  );
}
