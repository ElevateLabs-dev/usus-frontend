import { PageSkeleton } from "@/components/ui/skeleton";

export default function AppLoading() {
  return (
    <main className="min-h-screen bg-[var(--usus-background)] px-4 py-8 text-[var(--usus-text)] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <PageSkeleton variant="content" />
      </div>
    </main>
  );
}
