"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { PRIMARY_NAV, SYSTEM_NAV, TOOL_NAV, type NavItem } from "@/components/layout/nav-config";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { DISCLAIMER } from "@/lib/constants";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
}

function DrawerLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-sm border px-3.5 py-3 text-sm transition-all duration-150 active:scale-[0.98] ${
        active
          ? "border-line-strong bg-white/[0.06] text-ink"
          : "border-transparent text-dim hover:bg-white/[0.03] hover:text-ink"
      }`}
    >
      <Icon size={17} className={active ? "text-accent" : "text-mute"} aria-hidden />
      <span className="font-medium">{item.label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />}
    </Link>
  );
}

/** Drawer menu mobile: navigasi lengkap + pengaturan. */
export function Drawer({ open, onClose }: DrawerProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Pindahkan fokus ke panel saat dibuka.
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    }, 30);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      {/* Overlay */}
      <div
        className={`absolute inset-0 bg-black/70 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        aria-hidden
      />
      {/* Panel */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-label="Menu"
        inert={!open}
        className={`absolute inset-y-0 left-0 flex w-[min(360px,88vw)] flex-col border-r border-line-strong bg-bg-2 shadow-2xl shadow-black/60 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      >
        <div
          className="flex items-center justify-between border-b border-line px-5 py-4"
          style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}
        >
          <Logo size={24} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-sm border border-line-strong p-2 text-dim transition-all duration-150 hover:text-ink active:scale-95"
          >
            <X size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
          <nav aria-label="Menu utama" className="space-y-1">
            {PRIMARY_NAV.map((item) => (
              <DrawerLink key={item.href} item={item} active={pathname === item.href} onNavigate={onClose} />
            ))}
          </nav>

          <p className="mono mb-2 mt-6 px-3.5 text-[10px] tracking-[0.18em] text-mute uppercase">Koleksi</p>
          <nav aria-label="Menu koleksi" className="space-y-1">
            {TOOL_NAV.map((item) => (
              <DrawerLink key={item.href} item={item} active={pathname === item.href} onNavigate={onClose} />
            ))}
          </nav>

          <p className="mono mb-1 mt-6 px-3.5 text-[10px] tracking-[0.18em] text-mute uppercase">Sistem</p>
          <nav aria-label="Menu sistem" className="space-y-1">
            {SYSTEM_NAV.map((item) => (
              <DrawerLink key={item.href} item={item} active={pathname === item.href} onNavigate={onClose} />
            ))}
          </nav>

          <div className="mt-6 border-t border-line pt-4">
            <SettingsPanel compact />
          </div>
        </div>

        <div className="border-t border-line px-5 py-4" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)" }}>
          <p className="text-[11px] leading-relaxed text-mute">{DISCLAIMER}</p>
        </div>
      </aside>
    </div>
  );
}
