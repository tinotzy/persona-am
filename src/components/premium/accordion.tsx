"use client";

import { ChevronDown } from "lucide-react";

/**
 * FAQ accordion berbasis <details> — aksesibel secara native,
 * tanpa JavaScript, animasi ringan.
 */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-md)] border border-line">
      {items.map((item, i) => (
        <details key={item.q} className="group reveal" style={{ ["--i" as string]: i }}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-white/[0.03] sm:px-5 [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <ChevronDown
              size={15}
              className="flex-none text-mute transition-transform duration-200 group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="px-4 pt-0 pb-4 text-[13px] leading-relaxed text-dim sm:px-5">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
