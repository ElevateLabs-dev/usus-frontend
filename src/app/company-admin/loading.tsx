import { PageSkeleton } from "@/components/ui/skeleton";

export default function CompanyAdminLoading() {
  return (
    <main className="min-h-full bg-[var(--usus-background)] px-6 py-8 md:px-8 md:py-10">
      <PageSkeleton variant="dashboard" />
    </main>
  );
}
