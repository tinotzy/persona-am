import type { ReactNode } from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/* ------------------------------------------------------------------ */
/* Status badge (dot + label), bahasa desain dari referensi            */
/* ------------------------------------------------------------------ */

export type BadgeTone = "ok" | "warn" | "err" | "wait";

export function StatusBadge({
  tone,
  children,
  pulse,
}: {
  tone: BadgeTone;
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span className={`state state-${tone}`} aria-live="polite">
      <i
        className={pulse ? "animate-pulse-dot" : undefined}
        style={pulse ? { animationDuration: "1.2s" } : undefined}
        aria-hidden
      />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden />;
}

export function ResultSkeleton() {
  return (
    <div className="space-y-4 animate-fade-in" role="status" aria-label="Memuat hasil">
      <Skeleton className="h-4 w-40" />
      <div className="panel panel-ticks gap-4 p-4 sm:flex">
        <Skeleton className="h-40 w-full sm:h-32 sm:w-48 flex-none" />
        <div className="mt-4 w-full space-y-3 sm:mt-0">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/3" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Memuat data">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="panel flex gap-3 p-4">
          <Skeleton className="h-9 w-9 flex-none" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-8 w-16 flex-none" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty & error state                                                 */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center px-6 py-12 text-center animate-rise-in">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-line-strong text-mute">
        {icon ?? <Inbox size={20} aria-hidden />}
      </span>
      <h2 className="display text-base">{title}</h2>
      {description && (
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-dim">{description}</p>
      )}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = "Coba lagi",
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      className="panel animate-rise-in border-err/30 px-6 py-10 text-center"
      role="alert"
    >
      <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-err/40 text-err">
        <AlertTriangle size={19} aria-hidden />
      </span>
      <h2 className="display text-base">{title}</h2>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-dim">{description}</p>
      )}
      {onRetry && (
        <div className="mt-5 flex justify-center">
          <Button variant="outline" icon={<RefreshCw size={14} />} onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
