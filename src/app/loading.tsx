import { ListSkeleton } from "@/components/ui/feedback";

export default function RootLoading() {
  return (
    <div className="pt-4" role="status" aria-label="Memuat halaman">
      <div className="mb-6 space-y-3">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-8 w-64 max-w-full" />
        <div className="skeleton h-4 w-80 max-w-full" />
      </div>
      <ListSkeleton rows={3} />
    </div>
  );
}
