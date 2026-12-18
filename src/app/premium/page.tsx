import type { Metadata } from "next";
import { Crown, RotateCcw, ShieldCheck, Store, Wrench, Zap } from "lucide-react";
import { PageHeader } from "@/components/ui/logo";
import { Accordion } from "@/components/premium/accordion";
import { ActivationFlow } from "@/components/premium/activation-flow";
import { PLAY_STORE_URL, REPO_URL } from "@/lib/constants";
import { FAQ, RESTORE, STEPS, TROUBLESHOOT } from "@/lib/premium-content";

export const metadata: Metadata = {
  title: "AM Premium — Aktivasi & panduan resmi",
  description:
    "Aktivasi premium lewat magic link Gmail (diverifikasi server), panduan berlangganan resmi, restore purchase, troubleshooting, dan FAQ. Tanpa password.",
};

function Panel({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="panel panel-ticks reveal p-5 sm:p-6">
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
        title="Premium resmi"
        description="Aktifkan premium lewat magic link dari email Gmail kamu, atau ikuti panduan berlangganan resmi — tanpa password, tanpa akun pihak ketiga."
        action={
          <a href="#panel-activation" className="btn btn-accent">
            <Zap size={15} aria-hidden />
            <span>Aktivasi Premium</span>
          </a>
        }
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
          <h2 className="display text-[15px]">Aktivasi aman: HTTPS, tanpa password</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-dim">
            Persona AM <b className="text-ink">tidak pernah</b> meminta password. Email dan magic
            link hanya dikirim lewat HTTPS ke layanan aktivasi (api.qsr.web.id) untuk proses ini —
            tidak dicatat ke log dan tidak diteruskan ke pihak lain. Status{" "}
            <b className="text-ink">Premium aktif</b> hanya ditampilkan bila server verifikasi
            benar-benar mengonfirmasi. Jangan bagikan magic link ke siapa pun.
          </p>
        </div>
      </div>

      {/* Alur aktivasi — fitur utama AM Premium */}
      <ActivationFlow />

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

        <Panel title="sudah beli tapi belum aktif?" id="panel-restore">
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
