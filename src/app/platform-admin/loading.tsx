import { PageSkeleton } from "@/components/ui/skeleton";

export default function SegmentLoading() {
  return (
    <main className="min-h-full bg-[var(--usus-background)] px-4 py-8 text-[var(--usus-text)] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <PageSkeleton variant="dashboard" />
      </div>
    </main>
  );
}
