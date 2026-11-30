import type { ReactNode } from "react";

/** Theme-aware placeholder used while page data is loading. */
export function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-[var(--usus-surface-soft)] ${className}`}
    />
  );
}

function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5 ${className}`}>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-5 h-8 w-20" />
      <Skeleton className="mt-3 h-3 w-36" />
    </div>
  );
}

function SkeletonRows({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)]">
      <div className="hidden grid-cols-4 gap-4 border-b border-[var(--usus-border)] px-5 py-4 md:grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-20" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="grid grid-cols-2 gap-4 border-b border-[var(--usus-border)] px-5 py-4 last:border-b-0 md:grid-cols-4" style={{ gridTemplateColumns: `repeat(${Math.min(columns, 4)}, minmax(0, 1fr))` }}>
          {Array.from({ length: Math.min(columns, 4) }).map((__, col) => (
            <Skeleton key={col} className={`h-3 ${col === 0 ? "w-32" : "w-20"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({
  variant = "table",
  children,
}: {
  variant?: "dashboard" | "table" | "learning" | "detail" | "form" | "content";
  children?: ReactNode;
}) {
  return (
    <div role="status" aria-label="Loading page" aria-live="polite" className="w-full min-w-0 space-y-7">
      <span className="sr-only">Loading page content…</span>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-56 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      {variant === "dashboard" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
              <Skeleton className="h-4 w-40" /><Skeleton className="mt-6 h-40 w-full" />
            </div>
            <div className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
              <Skeleton className="h-4 w-40" />
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="mt-5 h-8 w-full" />)}
            </div>
          </div>
          <SkeletonRows rows={4} columns={4} />
        </>
      )}

      {variant === "table" && <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div><SkeletonRows /></>}

      {variant === "learning" && (
        <>
          <div className="rounded-3xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row"><div className="flex-1"><Skeleton className="h-4 w-44" /><Skeleton className="mt-5 h-12 w-28" /><Skeleton className="mt-3 h-3 w-52" /></div><Skeleton className="h-24 w-24 rounded-full" /></div>
            <Skeleton className="mt-8 h-2.5 w-full rounded-full" />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6"><Skeleton className="h-5 w-40" /><Skeleton className="mt-5 h-3 w-full" /><Skeleton className="mt-3 h-3 w-4/5" /><Skeleton className="mt-6 h-10 w-32" /></div>)}</div>
        </>
      )}

      {variant === "detail" && <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div><div className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6"><Skeleton className="h-5 w-48" /><Skeleton className="mt-6 h-40 w-full" /><Skeleton className="mt-4 h-3 w-3/4" /></div></>}

      {variant === "form" && <div className="space-y-5 rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">{Array.from({ length: 6 }).map((_, i) => <div key={i}><Skeleton className="h-3 w-28" /><Skeleton className="mt-2 h-10 w-full" /></div>)}</div>}

      {variant === "content" && <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div><SkeletonRows rows={6} columns={3} /></>}
      {children}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div role="status" aria-label="Loading records" className="space-y-0 divide-y divide-[var(--usus-border)]">
      <span className="sr-only">Loading records…</span>
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="grid grid-cols-2 gap-4 px-5 py-5 md:grid-cols-4" style={{ gridTemplateColumns: `repeat(${Math.min(columns, 4)}, minmax(0, 1fr))` }}>
          {Array.from({ length: Math.min(columns, 4) }).map((__, col) => (
            <Skeleton key={col} className={`h-3 ${col === 0 ? "w-32" : "w-20"}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading form" className="space-y-5 rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
      <span className="sr-only">Loading form…</span>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index}><Skeleton className="h-3 w-28" /><Skeleton className="mt-2 h-10 w-full" /></div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading report" className="space-y-6">
      <span className="sr-only">Loading report…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      <div className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6"><Skeleton className="h-5 w-48" /><Skeleton className="mt-6 h-40 w-full" /><Skeleton className="mt-4 h-3 w-3/4" /></div>
    </div>
  );
}


export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading content" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <span className="sr-only">Loading content…</span>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-4 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-4/5" />
          <div className="mt-6 flex items-center justify-between"><Skeleton className="h-6 w-20 rounded-full" /><Skeleton className="h-9 w-24" /></div>
        </div>
      ))}
    </div>
  );
}

export function UsageSkeleton() {
  return (
    <div role="status" aria-label="Loading usage report" className="space-y-6">
      <span className="sr-only">Loading usage report…</span>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      <div className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5"><Skeleton className="h-4 w-32" /><TableSkeleton rows={5} columns={5} /></div>
    </div>
  );
}
