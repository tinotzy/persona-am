import Link from "next/link";
import { PageHeader } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="pt-6">
      <PageHeader
        eyebrow="404"
        title="Halaman tidak ditemukan"
        description="Tautan yang kamu buka tidak tersedia di Persona AM."
      />
      <div className="panel panel-ticks p-6 text-center">
        <p className="mono mb-5 text-[13px] text-mute">ERR_ROUTE_NOT_FOUND</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link href="/finder" className="btn btn-accent">
            AM Finder
          </Link>
          <Link href="/guide" className="btn btn-outline">
            Panduan
          </Link>
        </div>
      </div>
    </div>
  );
}
