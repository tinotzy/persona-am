"use client";

import Link from "next/link";
import { Logo, VersionTag } from "@/components/ui/logo";
import { APP_VERSION } from "@/lib/constants";

/** Top bar mobile: tombol menu, wordmark, tag versi. */
export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md lg:hidden"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Buka menu"
          aria-haspopup="dialog"
          className="flex h-10 w-10 flex-none items-center justify-center rounded-sm border border-line-strong bg-black/30 transition-all duration-150 active:scale-95 hover:border-white/30"
        >
          <span className="flex flex-col gap-[4px]" aria-hidden>
            <span className="block h-[2px] w-[17px] bg-ink" />
            <span className="block h-[2px] w-[12px] bg-ink/70" />
            <span className="block h-[2px] w-[17px] bg-ink/40" />
          </span>
        </button>

        <Link href="/finder" className="min-w-0 flex-1" aria-label="Persona AM — beranda">
          <Logo size={24} />
        </Link>

        <VersionTag version={APP_VERSION} />
      </div>
    </header>
  );
}
