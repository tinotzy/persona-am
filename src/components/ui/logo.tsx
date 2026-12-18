import type { ReactNode } from "react";

/**
 * Mark Persona AM — jendela komposisi dengan dua layer timeline
 * dan playhead lime. Identitas sendiri, bukan logo Alight Motion.
 */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
      style={{ flex: "none" }}
    >
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="7"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <rect x="7" y="9" width="12" height="3.4" rx="1.7" fill="currentColor" fillOpacity="0.9" />
      <rect x="11" y="15.3" width="14" height="3.4" rx="1.7" fill="currentColor" fillOpacity="0.45" />
      <rect x="7" y="21.6" width="9" height="3.4" rx="1.7" fill="currentColor" fillOpacity="0.65" />
      <rect x="22.6" y="7" width="2.2" height="18" rx="1.1" fill="#c6f24e" />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  /** Sembunyikan wordmark (hanya mark). */
  markOnly?: boolean;
  className?: string;
}

/** Wordmark: mark + "Persona" putih + "AM" lime. */
export function Logo({ size = 28, markOnly = false, className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} className="text-ink" />
      {!markOnly && (
        <span
          className="display text-[17px] leading-none tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Persona <span className="text-accent">AM</span>
        </span>
      )}
    </span>
  );
}

/** Tag versi. */
export function VersionTag({ version }: { version: string }) {
  return (
    <span
      className="mono rounded-full border border-line-strong px-2.5 py-1 text-[10px] tracking-[0.14em] text-dim uppercase"
      aria-label={`Versi ${version}`}
    >
      v{version}
    </span>
  );
}

/** Kontainer eyebrow + judul + deskripsi halaman. */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow mb-3">{eyebrow}</p>
          <h1 className="display text-[28px] sm:text-[34px]">{title}</h1>
          {description && (
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-dim">{description}</p>
          )}
        </div>
        {action && <div className="flex-none">{action}</div>}
      </div>
    </header>
  );
}
