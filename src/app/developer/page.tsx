import type { Metadata } from "next";
import {
  Bookmark,
  Clock,
  Download,
  Github,
  Heart,
  Search,
  ShieldCheck,
  Star,
  Terminal,
} from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { APP_VERSION, DEVELOPER, DISCLAIMER, REPO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Developer — Tentang Persona AM",
  description:
    "Tentang Persona AM: fitur, versi, kredit, dan disclaimer. Dikembangkan oleh TinoXD.",
};

const FEATURES = [
  {
    icon: Search,
    title: "Cari preset cepat",
    desc: "Tempel link TikTok, temukan link preset Alight Motion dari caption & layanan pencarian.",
  },
  {
    icon: Download,
    title: "Video & audio downloader",
    desc: "Pratinjau video dan unduh MP4/MP3 lewat proxy server dengan allowlist host ketat.",
  },
  {
    icon: Clock,
    title: "Riwayat & favorit",
    desc: "Semua pencarian tercatat lokal di perangkat — lengkap dengan bintang favorit.",
  },
  {
    icon: Bookmark,
    title: "Preset library",
    desc: "Simpan preset favoritmu agar mudah ditemukan kembali kapan saja.",
  },
  {
    icon: Star,
    title: "Mode hemat data",
    desc: "Matikan animasi, batasi riwayat, dan kendalikan penyimpanan lewat pengaturan.",
  },
  {
    icon: ShieldCheck,
    title: "Tanpa akun & aman",
    desc: "Tanpa login, tanpa password, tanpa magic link — semua data tetap di perangkatmu.",
  },
];

const STACK = [
  ["Framework", "Next.js (App Router) + React"],
  ["Bahasa", "TypeScript (strict mode)"],
  ["Styling", "Tailwind CSS v4"],
  ["Animasi", "CSS transitions & keyframes (hormati reduced-motion)"],
  ["Deployment", "Vercel"],
  ["Storage", "localStorage per perangkat (IndexedDB tidak diperlukan)"],
];

export default function DeveloperPage() {
  return (
    <div>
      {/* Profil */}
      <section className="panel panel-ticks mb-5 p-6 text-center sm:p-8">
        <div className="mx-auto mb-5 flex h-[76px] w-[76px] items-center justify-center rounded-xl border border-line-strong bg-black/40 text-ink">
          <LogoMark size={46} />
        </div>
        <p className="eyebrow justify-center before:hidden">developer</p>
        <h1 className="display mt-2 text-[30px]">{DEVELOPER}</h1>
        <p className="mono mt-1.5 text-[12px] tracking-[0.14em] text-mute uppercase">
          Creator of Persona <span className="text-accent">AM</span> · v{APP_VERSION}
        </p>
        <p className="mx-auto mt-4 max-w-lg text-[13.5px] leading-relaxed text-dim">
          Persona AM membantu kamu menemukan link preset Alight Motion dari video TikTok,
          mengunduh video atau audio, serta menyimpan riwayat dan favorit — semuanya ringan,
          responsif untuk Android, dan tanpa login.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-solid">
            <Github size={15} aria-hidden />
            <span>Repository GitHub</span>
          </a>
          <a href="/guide" className="btn btn-outline">
            Panduan penggunaan
          </a>
        </div>
      </section>

      {/* Fitur */}
      <section className="mb-5">
        <h2 className="mono mb-3 text-[11px] tracking-[0.16em] text-mute uppercase">Fitur</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className="panel panel-hover reveal p-5"
                style={{ ["--i" as string]: i }}
              >
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-sm border border-line-strong text-accent">
                  <Icon size={16} aria-hidden />
                </span>
                <h3 className="text-[14px] font-semibold text-ink" style={{ fontFamily: "var(--font-display)" }}>
                  {f.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-dim">{f.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Info versi & stack */}
      <section className="panel panel-ticks mb-5 p-5 sm:p-6">
        <p className="mono mb-4 text-[11px] tracking-[0.16em] text-mute uppercase">Info versi</p>
        <dl>
          {[
            ["Versi", `v${APP_VERSION} (Persona AM)`],
            ["Developer", DEVELOPER],
            ["Repo", "github.com/tinotzy/persona-am"],
            ["Status", "Proyek independen — bukan produk resmi Alight Motion"],
            ...STACK,
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-[13px] last:border-0">
              <dt className="text-mute">{k}</dt>
              <dd className="text-right font-medium break-all text-ink" style={{ fontFamily: "var(--font-display)" }}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Kredit & disclaimer */}
      <section className="panel mb-5 p-5 sm:p-6">
        <p className="mono mb-4 text-[11px] tracking-[0.16em] text-mute uppercase">Kredit & disclaimer</p>
        <ul className="space-y-3 text-[13px] leading-relaxed text-dim">
          <li className="flex gap-3">
            <Terminal size={14} className="mt-1 flex-none text-mute" aria-hidden />
            <span>
              Dikembangkan sepenuhnya oleh <b className="text-ink">{DEVELOPER}</b> — desain,
              implementasi, dan pengamanan.
            </span>
          </li>
          <li className="flex gap-3">
            <Heart size={14} className="mt-1 flex-none text-mute" aria-hidden />
            <span>
              Terima kasih kepada pembuat preset & editor komunitas yang membagikan karya mereka.
            </span>
          </li>
          <li className="flex gap-3">
            <ShieldCheck size={14} className="mt-1 flex-none text-mute" aria-hidden />
            <span>
              Informasi premium, unduhan, dan pencarian bergantung pada layanan pihak ketiga yang
              dapat berubah sewaktu-waktu. Status layanan ditampilkan apa adanya.
            </span>
          </li>
        </ul>
        <p className="mt-5 border-t border-line pt-4 text-[12.5px] leading-relaxed text-warn">
          {DISCLAIMER} Alight Motion adalah merek dagang Alight Creative; TikTok adalah milik ByteDance.
          Gunakan hanya untuk tujuan yang sah dan hormati hak konten pembuat.
        </p>
      </section>
    </div>
  );
}
