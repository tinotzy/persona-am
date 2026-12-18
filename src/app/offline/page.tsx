import { WifiOff } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";

export const dynamic = "force-static";

/**
 * Halaman fallback offline — disimpan service worker untuk
 * dibuka saat perangkat tidak memiliki koneksi.
 */
export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-line-strong bg-panel text-ink">
        <LogoMark size={34} />
      </div>
      <p className="eyebrow justify-center before:hidden">offline</p>
      <h1 className="display mt-2 text-2xl">Tidak ada koneksi</h1>
      <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-dim">
        Persona AM sedang tidak dapat terhubung ke jaringan. Beberapa halaman mungkin masih bisa
        dibuka — fitur pencarian & unduhan tetap membutuhkan internet.
      </p>
      <a href="/finder" className="btn btn-accent mt-6">
        <WifiOff size={15} aria-hidden />
        <span>Coba muat ulang</span>
      </a>
    </main>
  );
}
