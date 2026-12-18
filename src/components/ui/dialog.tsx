"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Dialog konfirmasi aksi destruktif.
 * Menangani Esc, klik overlay, dan penguncian fokus sederhana.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCancel();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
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
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-5 animate-overlay-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={description ? "confirm-desc" : undefined}
        className="panel panel-ticks w-full max-w-sm animate-modal-in p-6"
        style={{ borderColor: "rgb(255 255 255 / 0.22)" }}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="confirm-title" className="display text-lg">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="-mt-1 -mr-1 rounded p-1.5 text-mute transition-colors hover:text-ink"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>
        {description && (
          <p id="confirm-desc" className="mb-6 text-[13.5px] leading-relaxed text-dim">
            {description}
          </p>
        )}
        <div className="flex gap-2.5">
          <Button ref={cancelRef} variant="ghost" block onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? "danger" : "solid"} block onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toggle switch                                                       */
/* ------------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  id?: string;
}) {
  const toggleId = id ?? `toggle-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <label htmlFor={toggleId} className="block cursor-pointer text-[13.5px] font-medium text-ink">
          {label}
        </label>
        {description && (
          <p className="mt-0.5 text-[12px] leading-relaxed text-mute">{description}</p>
        )}
      </div>
      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-[22px] w-[40px] flex-none rounded-full border transition-colors duration-200 ${
          checked ? "border-accent bg-accent/25" : "border-line-strong bg-black/40"
        }`}
      >
        <span
          className={`absolute top-[2px] h-[16px] w-[16px] rounded-full transition-all duration-200 ${
            checked ? "left-[20px] bg-accent" : "left-[2px] bg-mute"
          }`}
          aria-hidden
        />
      </button>
    </div>
  );
}
