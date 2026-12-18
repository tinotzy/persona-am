"use client";

import { APP_VERSION, DEVELOPER, DISCLAIMER, REPO_URL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-line pt-6 text-center lg:text-left">
      <p
        className="text-[13px] text-dim"
        style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}
      >
        Persona <span className="text-accent">AM</span>
        <span className="mono ml-2 text-[11px] font-normal text-mute">v{APP_VERSION}</span>
      </p>
      <p className="mt-1.5 text-[12px] text-mute">
        Developer:{" "}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-dim underline underline-offset-2 transition-colors hover:text-ink"
        >
          {DEVELOPER}
        </a>
      </p>
      <p className="mx-auto mt-3 max-w-md text-[11.5px] leading-relaxed text-mute/80 lg:mx-0">
        {DISCLAIMER} © {new Date().getFullYear()} {DEVELOPER}.
      </p>
    </footer>
  );
}
