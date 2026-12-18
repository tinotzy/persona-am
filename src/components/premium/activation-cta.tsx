"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ShieldCheck, Store, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAY_STORE_URL } from "@/lib/constants";
import { STEPS } from "@/lib/premium-content";

/**
 * Tombol "Aktivasi Premium" + panduan aktivasi resmi.
 *
 * Keputusan desain: aktivasi TIDAK dilakukan oleh Persona AM (tidak ada
 * integrasi resmi yang dapat diverifikasi). Tombol ini membuka panduan
 * langkah resmi + jalur Play Store — tanpa email, tanpa magic link.
 */
export function ActivationCta() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], input, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  function scrollToRestore() {
    setOpen(false);
    requestAnimationFrame(() => {
      const el = document.getElementById("panel-restore");
      if (!el) return;
      const calm =
        document.documentElement.dataset.calm === "1" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    });
  }

  return (
    <>
      <Button
        variant="accent"
        icon={<Zap size={15} aria-hidden />}
        onClick={() => setOpen(true)}
      >
        Aktivasi Premium
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-5 animate-overlay-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          role="presentation"
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="activation-title"
            className="panel panel-ticks max-h-[86vh] w-full max-w-md overflow-y-auto animate-modal-in p-6"
            style={{ borderColor: "rgb(255 255 255 / 0.22)" }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-md border border-accent/40 bg-accent/10 text-accent">
                  <Zap size={16} aria-hidden />
                </span>
                <h2 id="activation-title" className="display text-[17px]">
                  Aktivasi Premium resmi
                </h2>
              </div>
              <button
                type="button"
                ref={closeRef}
                onClick={() => setOpen(false)}
                className="-mt-1 -mr-1 rounded p-1.5 text-mute transition-colors hover:text-ink"
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mb-4 flex items-start gap-3 rounded-[var(--radius-sm)] border border-accent/25 bg-accent/[0.06] p-3.5">
              <ShieldCheck size={15} className="mt-0.5 flex-none text-accent" aria-hidden />
              <p className="text-[12.5px] leading-relaxed text-dim">
                Persona AM <b className="text-ink">tidak mengaktifkan</b> premium secara langsung —
                tidak ada integrasi resmi yang dapat diverifikasi. Aktivasi hanya bisa dilakukan di
                dalam aplikasi Alight Motion lewat pembelian resmi toko aplikasi.
              </p>
            </div>

            <ol className="space-y-2.5">
              {STEPS.map((step, i) => (
                <li key={step} className="flex gap-3 text-[13px] leading-relaxed text-dim">
                  <span
                    className="mono flex h-5 w-5 flex-none items-center justify-center rounded-sm border border-line-strong text-[10.5px] text-accent"
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <p className="mt-4 flex items-start gap-2.5 border-t border-line pt-3.5 text-[12px] leading-relaxed text-warn">
              <AlertTriangle size={14} className="mt-0.5 flex-none" aria-hidden />
              <span>
                Jangan pernah memberikan magic link login atau password kepada siapa pun — termasuk
                “bantuan aktivasi” di media sosial.
              </span>
            </p>

            <div className="mt-5 space-y-2.5">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent btn-block"
              >
                <Store size={15} aria-hidden />
                <span>Buka di Play Store</span>
              </a>
              <div className="flex gap-2.5">
                <Button variant="ghost" block onClick={scrollToRestore}>
                  Lihat cara restore
                </Button>
                <Button variant="ghost" block onClick={() => setOpen(false)}>
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
