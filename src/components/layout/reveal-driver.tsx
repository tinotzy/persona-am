"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Penggerak reveal GLOBAL.
 *
 * Semua elemen `.reveal` di dokumen diamati IntersectionObserver dan
 * ditandai `is-visible` saat masuk viewport — termasuk elemen yang baru
 * muncul setelah interaksi (MutationObserver). Halaman yang tidak
 * memanggil useReveal (mis. /premium, /guide, /developer) tetap tampil
 * benar; tanpa ini semua isi halaman tetap opacity:0.
 */
export function RevealDriver() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );

    let raf = 0;
    const scan = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document
          .querySelectorAll<HTMLElement>(".reveal:not(.is-visible)")
          .forEach((el) => io.observe(el));
      });
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
