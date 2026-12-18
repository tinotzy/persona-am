"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * IntersectionObserver-driven reveal. Elemen dengan class `reveal`
 * mendapat `is-visible` saat masuk viewport (sekali saja).
 * Menghormati prefers-reduced-motion & mode tenang via CSS.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  enabled = true,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;

    const targets = node.querySelectorAll<HTMLElement>(".reveal");
    const list = targets.length ? [node, ...Array.from(targets)] : [node];

    if (!("IntersectionObserver" in window)) {
      list.forEach((el) => el.classList.add("is-visible"));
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

    list.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);

  return ref;
}

/** Media query responsif (hook kecil, SSR-aman). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);
  return matches;
}

/** Debounce nilai (pencarian riwayat). */
export function useDebounced<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
