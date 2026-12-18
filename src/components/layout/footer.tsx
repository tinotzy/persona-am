"use client";

import { useEffect, useState } from "react";

import { APP_VERSION, DEVELOPER, DISCLAIMER } from "@/lib/constants";

type VisitState = "loading" | number | "unavailable";

export function Footer() {
  const [visits, setVisits] = useState<VisitState>("loading");

  useEffect(() => {
    let hit = true;
    try {
      hit = sessionStorage.getItem("personaam:visit") !== "1";
    } catch {
      hit = true;
    }
    fetch(hit ? "/api/visits?hit=1" : "/api/visits", {
      signal: AbortSignal.timeout(8_000),
    })
      .then((r) => r.json())
      .then((j: { ok?: boolean; count?: number | null }) => {
        if (j && j.ok === true && typeof j.count === "number") {
          setVisits(j.count);
          if (hit) {
            try {
              sessionStorage.setItem("personaam:visit", "1");
            } catch {
              /* abaikan */
            }
          }
        } else {
          setVisits("unavailable");
        }
      })
      .catch(() => setVisits("unavailable"));
  }, []);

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
        Developer: <span className="text-dim">{DEVELOPER}</span>
        <span className="mx-2 text-line-strong" aria-hidden>
          ·
        </span>
        Kunjungan:{" "}
        {visits === "loading" ? (
          <span className="text-mute/70">…</span>
        ) : visits === "unavailable" ? (
          <span className="text-mute/70">—</span>
        ) : (
          <span className="font-medium text-dim">{visits.toLocaleString("id-ID")}</span>
        )}
      </p>
      <p className="mx-auto mt-3 max-w-md text-[11.5px] leading-relaxed text-mute/80 lg:mx-0">
        {DISCLAIMER} © {new Date().getFullYear()} {DEVELOPER}.
      </p>
    </footer>
  );
}
