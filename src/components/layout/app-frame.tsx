"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { TopBar } from "@/components/layout/top-bar";
import { Drawer } from "@/components/layout/drawer";
import { Footer } from "@/components/layout/footer";
import { SWRegister } from "@/components/layout/sw-register";
import { RevealDriver } from "@/components/layout/reveal-driver";

/**
 * Kerangka aplikasi: sidebar (desktop), topbar + bottom nav + drawer (mobile),
 * transisi halaman, dan registrasi service worker.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative z-10 min-h-dvh">
      <RevealDriver />
      <SWRegister />
      <Sidebar />
      <TopBar onOpenMenu={() => setMenuOpen(true)} />
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="lg:pl-[252px]">
        <main
          id="konten"
          className="mx-auto w-full max-w-3xl px-4 pt-6 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-6 lg:max-w-4xl lg:px-10 lg:pt-10 lg:pb-16"
        >
          <div key={pathname} className="animate-page-in">
            {children}
          </div>
          <Footer />
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
