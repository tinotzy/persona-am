"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log untuk debugging tanpa memblokir pengguna.
    console.error("[Persona AM] render error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-5 text-center">
      <ErrorState
        title="Terjadi kesalahan"
        description="Halaman ini gagal dimuat. Coba muat ulang — bila masalah berlanjut, kembali ke AM Finder."
        onRetry={reset}
        retryLabel="Coba lagi"
      />
      <div className="mt-4">
        <Button variant="ghost" size="sm" onClick={() => window.location.assign("/finder")}>
          Kembali ke AM Finder
        </Button>
      </div>
    </div>
  );
}
