"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo, VersionTag } from "@/components/ui/logo";
import { PRIMARY_NAV, SYSTEM_NAV, TOOL_NAV, type NavItem } from "@/components/layout/nav-config";
import { APP_VERSION, DISCLAIMER } from "@/lib/constants";

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-sm border px-3 py-2.5 text-[13px] transition-all duration-150 ${
        active
          ? "border-line-strong bg-white/[0.06] text-ink"
          : "border-transparent text-dim hover:border-line hover:bg-white/[0.03] hover:text-ink"
      }`}
    >
      <Icon
        size={16}
        className={active ? "text-accent" : "text-mute transition-colors group-hover:text-dim"}
        aria-hidden
      />
      <span className="font-medium">{item.label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />}
    </Link>
  );
}

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <div className="mb-5">
      <p className="mono mb-2 px-3 text-[10px] tracking-[0.18em] text-mute uppercase">{title}</p>
      <nav aria-label={title} className="space-y-0.5">
        {items.map((item) => (
          <NavRow key={item.href} item={item} active={pathname === item.href} />
        ))}
      </nav>
    </div>
  );
}

/** Sidebar desktop. */
export function Sidebar() {
  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col border-r border-line bg-bg-2/90 px-4 pt-7 pb-6 backdrop-blur-sm lg:flex"
      aria-label="Navigasi samping"
    >
      <Link href="/finder" className="mb-8 flex items-center justify-between px-2" aria-label="Persona AM — beranda">
        <Logo size={26} />
        <VersionTag version={APP_VERSION} />
      </Link>

      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        <NavGroup title="Utama" items={PRIMARY_NAV} />
        <NavGroup title="Koleksi" items={TOOL_NAV} />
        <NavGroup title="Sistem" items={SYSTEM_NAV} />
      </div>

      <div className="mt-4 border-t border-line pt-4 px-2">
        <p className="text-[11px] leading-relaxed text-mute">
          Proyek independen oleh{" "}
          <span className="text-dim" style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
            TinoXD
          </span>
        </p>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-mute/70">{DISCLAIMER}</p>
      </div>
    </aside>
  );
}
