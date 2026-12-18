"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV } from "@/components/layout/nav-config";

/**
 * Bottom navigation mobile — 4 menu utama, target sentuh lega,
 * menghormati safe-area Android/iOS.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-bg/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navigasi utama"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-sm border px-1 py-1.5 transition-all duration-150 active:scale-[0.96] ${
                active
                  ? "border-line-strong bg-white/[0.07] text-ink"
                  : "border-transparent text-mute hover:text-dim"
              }`}
            >
              <Icon size={18} className={active ? "text-accent" : ""} aria-hidden strokeWidth={active ? 2.2 : 1.8} />
              <span
                className={`text-[10px] tracking-wide ${active ? "font-semibold text-ink" : "font-medium"}`}
              >
                {item.shortLabel ?? item.label}
              </span>
              <span
                className={`h-0.5 w-4 rounded-full transition-colors ${active ? "bg-accent" : "bg-transparent"}`}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
