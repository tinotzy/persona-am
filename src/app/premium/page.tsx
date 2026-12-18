import type { Metadata } from "next";
import { Crown, RotateCcw, ShieldCheck, Store, Wrench } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { Accordion } from "@/components/premium/accordion";
import { PLAY_STORE_URL, REPO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "AM Premium — Panduan aktivasi resmi",
  description:
    "Informasi membership resmi Alight Motion: cara berlangganan, memulihkan pembelian, troubleshooting, dan FAQ. Tanpa magic link, tanpa password.",
};

const STEPS = [
  "Pasang Alight Motion resmi dari Play Store (Android) atau App Store (iOS).",
  "Buka aplikasi dan masuk ke akun yang kamu gunakan untuk pembelian.",
  "Buka menu membership / premium di dalam aplikasi.",
  "Pilih paket, periksa harga dan masa berlaku, lalu bayar lewat toko aplikasi resmi.",
];

const RESTORE = [
  "Pastikan kamu masuk dengan akun toko aplikasi yang sama seperti saat membeli.",
  "Perbarui Alight Motion ke versi terbaru dari toko aplikasi.",
  "Buka menu membership, lalu pilih opsi “Restore Purchase” / “Pulihkan Pembelian”.",
  "Restart aplikasi bila statusnya belum berubah, lalu coba pulihkan sekali lagi.",
];

const TROUBLESHOOT = [
  "Pembelian belum muncul: tunggu beberapa menit, pastikan koneksi stabil, lalu restore.",
  "Salah akun: periksa akun Google/Apple aktif di perangkat — pembelian terikat akun.",
  "Aplikasi lama: perbarui ke versi terbaru sebelum melakukan restore.",
  "Masalah berlanjut: hubungi dukungan resmi lewat halaman listing aplikasi di toko aplikasi.",
];

const FAQ = [
  {
    q: "Apakah Persona AM bisa mengaktifkan Premium untukku?",
    a: "Tidak. Persona AM tidak menawarkan aktivasi otomatis, tidak meminta email, password, maupun magic link login. Aktivitas premium hanya dilakukan resmi di dalam aplikasi Alight Motion melalui toko aplikasi.",
  },
  {
    q: "Mengapa dulu ada fitur email & magic link?",
    a: "Versi lama alat komunitas mengirim magic link login ke layanan pihak ketiga. Alur itu berisiko tinggi (magic link = akses akun) dan sengaja TIDAK dibawa ke Persona AM. Jangan pernah memberikan magic link login ke siapa pun.",
  },
  {
    q: "Berapa harga langganan Premium?",
    a: "Harga dan masa berlaku ditentukan oleh toko aplikasi dan dapat berbeda per wilayah. Cek langsung di menu membership dalam aplikasi Alight Motion untuk harga terkini.",
  },
  {
    q: "Apakah aman membeli lewat pihak ketiga?",
    a: "Jangan. Pembelian hanya aman melalui mekanisme in-app purchase resmi di Play Store/App Store. Hindari penjual “premium murah” yang meminta akun atau magic link kamu.",
  },
  {
    q: "Bagaimana jika saya kehilangan akses premium?",
    a: "Masuk dengan akun pembelian yang sama, perbarui aplikasi, lalu gunakan Restore Purchase. Bila tetap gagal, hubungi dukungan resmi Alight Motion dari halaman aplikasi di toko aplikasi.",
  },
  {
    q: "Apakah Persona AM resmi berafiliasi dengan Alight Motion?",
    a: "Tidak. Persona AM adalah proyek independen oleh TinoXD dan tidak berafiliasi dengan Alight Creative (Alight Motion) maupun TikTok.",
  },
];

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel panel-ticks reveal p-5 sm:p-6">
      <p className="mono mb-4 text-[11px] tracking-[0.16em] text-mute uppercase">{title}</p>
      {children}
    </section>
  );
}

export default function PremiumPage() {
  return (
    <div>
      <PageHeader
        eyebrow="am premium"
        title="Panduan Premium resmi"
        description="Pusat informasi keanggotaan Alight Motion: cara berlangganan, memulihkan pembelian, dan menyelesaikan masalah — seluruhnya lewat jalur resmi."
      />

      {/* Catatan keamanan */}
      <div
        className="panel mb-5 flex items-start gap-4 border-accent/25 p-5 reveal"
        style={{ ["--i" as string]: 0 }}
        role="note"
      >
        <span className="flex h-10 w-10 flex-none items-center justify-center rounded-md border border-accent/40 bg-accent/10 text-accent">
          <ShieldCheck size={18} aria-hidden />
        </span>
        <div>
          <h2 className="display text-[15px]">Keamanan akunmu, jalur resmi saja</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-dim">
            Persona AM <b className="text-ink">tidak pernah</b> meminta password, email login, atau
            magic link Alight Motion. Aktivasi otomatis pihak ketiga tidak digunakan karena tidak
            dapat diverifikasi keamanannya. Semua langkah premium dilakukan di aplikasi resmi.
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        <Panel title="cara berlangganan resmi">
          <ol className="space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex gap-3.5 text-[13.5px] leading-relaxed text-dim">
                <span
                  className="mono flex h-6 w-6 flex-none items-center justify-center rounded-sm border border-line-strong text-[11px] text-accent"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-accent btn-block mt-5"
          >
            <Store size={15} aria-hidden />
            <span>Buka di Play Store</span>
          </a>
        </Panel>

        <Panel title="sudah beli tapi belum aktif?">
          <ol className="space-y-3">
            {RESTORE.map((step, i) => (
              <li key={step} className="flex gap-3.5 text-[13.5px] leading-relaxed text-dim">
                <span
                  className="mono flex h-6 w-6 flex-none items-center justify-center rounded-sm border border-line-strong text-[11px] text-accent"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 flex items-start gap-2.5 border-t border-line pt-4 text-[12.5px] leading-relaxed text-warn">
            <RotateCcw size={14} className="mt-0.5 flex-none" aria-hidden />
            <span>
              Jangan pernah memberikan magic link login atau password kepada siapa pun — termasuk
              “bantuan aktivasi” di media sosial.
            </span>
          </p>
        </Panel>

        <Panel title="troubleshooting">
          <ul className="space-y-2.5">
            {TROUBLESHOOT.map((item) => (
              <li key={item} className="flex gap-3 text-[13.5px] leading-relaxed text-dim">
                <Wrench size={14} className="mt-1 flex-none text-mute" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <section className="reveal">
          <p className="mono mb-3 flex items-center gap-2 text-[11px] tracking-[0.16em] text-mute uppercase">
            <Crown size={13} className="text-accent" aria-hidden />
            FAQ
          </p>
          <Accordion items={FAQ} />
        </section>

        <p className="text-[11.5px] leading-relaxed text-mute reveal">
          Sumber kebijakan &amp; aplikasi resmi:{" "}
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-dim underline underline-offset-2 hover:text-ink"
          >
            Alight Motion di Google Play
          </a>
          {" · "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-dim underline underline-offset-2 hover:text-ink"
          >
            repositori Persona AM
          </a>
          .
        </p>
      </div>
    </div>
  );
}
