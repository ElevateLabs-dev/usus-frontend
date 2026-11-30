"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";

import { SessionTranscript } from "@/components/history/session-transcript";
import { getHistorySession } from "@/services/history";
import type { HistorySession } from "@/types/history";

interface HistoryReviewPageProps {
  params: Promise<{
    sessionId: string;
  }>;
}

function SessionReviewSkeleton() {
  return (
    <main className="min-h-full bg-[var(--usus-background)]">
      <div className="mx-auto max-w-5xl animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-4 w-32 rounded bg-[var(--usus-border)]" />

        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row">
            <div className="w-full space-y-4">
              <div className="h-4 w-28 rounded bg-[var(--usus-border)]" />
              <div className="h-7 w-3/4 rounded bg-[var(--usus-border)]" />
              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-full bg-[var(--usus-border)]" />
                <div className="h-6 w-24 rounded-full bg-[var(--usus-border)]" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-[var(--usus-border)]" />
              <div className="h-10 w-20 rounded bg-[var(--usus-border)]" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="mb-6 h-6 w-44 rounded bg-[var(--usus-border)]" />
          <div className="space-y-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-3">
                <div className="flex justify-between">
                  <div className="h-4 w-32 rounded bg-[var(--usus-border)]" />
                  <div className="h-4 w-12 rounded bg-[var(--usus-border)]" />
                </div>
                <div className="h-2 rounded-full bg-[var(--usus-border)]" />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="mb-6 h-6 w-40 rounded bg-[var(--usus-border)]" />
          <div className="space-y-5">
            <div className="h-20 w-3/4 rounded-2xl bg-[var(--usus-border)]" />
            <div className="ml-auto h-24 w-3/4 rounded-2xl bg-[var(--usus-border)]" />
            <div className="h-16 w-2/3 rounded-2xl bg-[var(--usus-border)]" />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="mb-6 h-6 w-44 rounded bg-[var(--usus-border)]" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-3 w-20 rounded bg-[var(--usus-border)]" />
                <div className="h-4 w-28 rounded bg-[var(--usus-border)]" />
              </div>
            ))}
          </div>
        </section>

        <div className="flex gap-3">
          <div className="h-12 w-36 rounded-xl bg-[var(--usus-border)]" />
          <div className="h-12 w-40 rounded-xl bg-[var(--usus-border)]" />
        </div>
      </div>
    </main>
  );
}

const primaryButtonClass = `
  inline-flex items-center justify-center
  rounded-xl
  bg-[var(--usus-primary)]
  px-5 py-3
  text-sm font-semibold
  text-[var(--usus-on-primary)]
  transition-colors
  hover:bg-[var(--usus-primary-hover)]
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[var(--usus-primary)]
  focus-visible:ring-offset-2
  focus-visible:ring-offset-[var(--usus-background)]
`;

const secondaryButtonClass = `
  inline-flex items-center justify-center
  rounded-xl
  border border-[var(--usus-border)]
  bg-[var(--usus-surface)]
  px-5 py-3
  text-sm font-medium
  text-[var(--usus-text)]
  transition-colors
  hover:border-[var(--usus-primary)]
  hover:bg-[var(--usus-surface-soft)]
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-[var(--usus-primary)]
  focus-visible:ring-offset-2
  focus-visible:ring-offset-[var(--usus-background)]
`;

export default function HistoryReviewPage({
  params,
}: HistoryReviewPageProps) {
  const { sessionId } = use(params);

  const [session, setSession] = useState<HistorySession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      setLoading(true);
      setError("");

      try {
        const data = await getHistorySession(sessionId);

        if (!cancelled) {
          setSession(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this session.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      cancelled = true;
    };
  }, [sessionId, attempt]);

  function retry() {
    setSession(null);
    setError("");
    setLoading(true);
    setAttempt((current) => current + 1);
  }

  if (loading) {
    return <SessionReviewSkeleton />;
  }

  if (error) {
    return (
      <main className="min-h-full bg-[var(--usus-background)]">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-[var(--usus-text)]">
            Could not load this session
          </h1>

          <p
            role="alert"
            className="mt-2 text-sm text-[var(--usus-text-muted)]"
          >
            {error}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className={`${primaryButtonClass} cursor-pointer`}
            >
              Try again
            </button>

            <Link href="/history" className={secondaryButtonClass}>
              Back to history
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-full bg-[var(--usus-background)]">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-[var(--usus-text)]">
            Session not found
          </h1>

          <p className="mt-2 text-sm text-[var(--usus-text-muted)]">
            We could not find the training session you requested.
          </p>

          <Link
            href="/history"
            className={`${primaryButtonClass} mt-6`}
          >
            Back to history
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-[var(--usus-background)]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">

        <Link
          href="/history"
          className="inline-flex text-sm font-medium text-[var(--usus-text-muted)] transition-colors hover:text-[var(--usus-text)]"
        >
          ← Back to history
        </Link>

        {/* Session header */}
        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6 shadow-[var(--usus-shadow)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-[var(--usus-text-muted)]">
                {session.category}
              </p>

              <h1 className="mt-2 text-2xl font-semibold text-[var(--usus-text)]">
                {session.scenarioTitle}
              </h1>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-[var(--usus-border)] px-3 py-1 text-xs text-[var(--usus-text-muted)]">
                  {session.difficulty}
                </span>

                <span className="rounded-full bg-[var(--usus-primary-soft)] px-3 py-1 text-xs text-[var(--usus-text)]">
                  {session.status}
                </span>
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-sm text-[var(--usus-text-muted)]">
                Session score
              </p>

              <p className="mt-1 text-4xl font-semibold text-[var(--usus-text)]">
                {session.score}%
              </p>
            </div>
          </div>
        </section>

        {/* Skill performance */}
        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <h2 className="text-lg font-semibold text-[var(--usus-text)]">
            Skill performance
          </h2>

          {session.skills.length === 0 ? (
            <p className="mt-5 text-sm text-[var(--usus-text-muted)]">
              No skill breakdown is available for this session.
            </p>
          ) : (
            <div className="mt-5 space-y-5">
              {session.skills.map((skill) => (
                <div key={skill.id}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-[var(--usus-text)]">
                      {skill.name}
                    </span>

                    <span className="text-sm font-semibold text-[var(--usus-text)]">
                      {skill.score}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[var(--usus-progress-track)]">
                    <div
                      className="h-full rounded-full bg-[var(--usus-primary)] transition-all duration-500"
                      style={{
                        width: `${Math.min(Math.max(skill.score, 0), 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Conversation */}
        <SessionTranscript messages={session.transcript} />

        {/* Session information */}
        <section className="rounded-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <h2 className="text-lg font-semibold text-[var(--usus-text)]">
            Session information
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-[var(--usus-text-muted)]">
                Started
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--usus-text)]">
                {new Date(session.startedAt).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--usus-text-muted)]">
                Completed
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--usus-text)]">
                {new Date(session.completedAt).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--usus-text-muted)]">
                Duration
              </p>
              <p className="mt-1 text-sm font-medium text-[var(--usus-text)]">
                {Math.floor(session.durationSeconds / 60)} min{" "}
                {session.durationSeconds % 60} sec
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--usus-text-muted)]">
                Session ID
              </p>
              <p
                className="mt-1 truncate text-sm font-medium text-[var(--usus-text)]"
                title={session.sessionId}
              >
                {session.sessionId}
              </p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/scenarios/${session.scenarioId}`}
            className={primaryButtonClass}
          >
            Practice again
          </Link>

          <Link
            href="/scenarios"
            className={secondaryButtonClass}
          >
            Browse scenarios
          </Link>
        </div>
      </div>
    </main>
  );
}