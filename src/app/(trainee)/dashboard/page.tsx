"use client";

import {
  useAuthUser,
} from "@/hooks/use-auth-user";

import {
  useEffect,
  useState,
} from "react";

import {
  getDashboard,
  type DashboardData,
} from "@/services/dashboard-service";

import {
  OverallProgress,
} from "@/components/dashboard/overall-progress";

import {
  SkillPerformance,
} from "@/components/dashboard/skill-performance";

import {
  ContinueTraining,
} from "@/components/dashboard/continue-training";

import {
  RecentSessions,
} from "@/components/dashboard/recent-sessions";

import {
  RecommendedScenarios,
} from "@/components/dashboard/recommended-scenarios";

import {
  QuickActions,
} from "@/components/dashboard/quick-actions";

import { TraineeWalkthrough } from "@/components/walkthrough/trainee-walkthrough";


export default function DashboardPage() {
  const user =
    useAuthUser();

  const [data, setData] =
    useState<DashboardData | null>(
      null,
    );

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const result =
          await getDashboard();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your dashboard.",
          );
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return (
      <div
        aria-busy={!error}
        aria-live="polite"
        className="min-h-full bg-[var(--usus-background)] text-[var(--usus-text)]"
      >
        <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {error ? (
            <p role="alert" className="text-sm text-[var(--usus-danger)]">
              {error}
            </p>
          ) : (
            <DashboardSkeleton />
          )}
        </main>
      </div>
    );
  }


  return (
    <div
      className="
        min-h-full
        bg-[var(--usus-background)]
        text-[var(--usus-text)]
        transition-colors
        duration-200
      "
    >

      <main
        className="
          mx-auto
          w-full
          max-w-7xl
          space-y-8
          px-4
          py-8
          sm:px-6
          lg:px-8
        "
      >

        {/* Welcome */}

        <section data-walkthrough="welcome">

          <p
            className="
              text-sm
              text-[var(--usus-text-muted)]
            "
          >
            Dashboard / Trainee
          </p>


          <h1
            className="
              mt-2
              text-3xl
              font-bold
              tracking-tight
              text-[var(--usus-text)]
            "
          >
            Welcome back
          </h1>


          <p
            className="
              mt-2
              max-w-2xl
              text-sm
              text-[var(--usus-text-muted)]
            "
          >
            {user?.email ??
              "Loading account..."}
          </p>


          <p
            className="
              mt-2
              max-w-2xl
              text-sm
              text-[var(--usus-text-muted)]
            "
          >
            Keep building your
            customer service skills.
            Your next training session
            is waiting for you.
          </p>

        </section>


        {/* Overall progress */}

        <section
          className="
            grid
            gap-6
            lg:grid-cols-[1.3fr_1fr]
          "
        >

          <OverallProgress
            score={
              data.overall.score
            }
            completion={
              data.overall.completion
            }
            completed={
              data.overall
                .scenariosCompleted
            }
            total={
              data.overall
                .totalScenarios
            }
          />


          <SkillPerformance
            skills={
              data.skills
            }
          />

        </section>


        {/* Continue training */}

        <ContinueTraining
          items={
            data.continueTraining
          }
        />


        {/* Recent sessions */}

        <section
          className="
            grid
            gap-6
            xl:grid-cols-[1.4fr_1fr]
          "
        >

          <RecentSessions
            sessions={
              data.recentSessions
            }
          />


          <QuickActions />

        </section>


        {/* Recommendations */}

        <RecommendedScenarios
          scenarios={
            data.recommendations
          }
        />

      </main>

      {user?.role === "trainee" && user.id && (
        <TraineeWalkthrough
          key={user.id}
          userId={user.id}
        />
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading dashboard">
      <section className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-[var(--usus-border)]" />
        <div className="h-9 w-56 max-w-full animate-pulse rounded bg-[var(--usus-border)]" />
        <div className="h-4 w-48 max-w-full animate-pulse rounded bg-[var(--usus-border)]" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[var(--usus-border)]" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="min-h-64 animate-pulse rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="h-4 w-32 rounded bg-[var(--usus-border)]" />
          <div className="mt-4 h-9 w-24 rounded bg-[var(--usus-border)]" />
          <div className="mt-3 h-3 w-44 rounded bg-[var(--usus-border)]" />
          <div className="mt-8 h-2 w-full rounded-full bg-[var(--usus-border)]" />
        </div>
        <div className="min-h-64 rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)] p-6">
          <div className="h-4 w-36 animate-pulse rounded bg-[var(--usus-border)]" />
          <div className="mt-7 space-y-6">
            {[1, 2, 3].map((item) => (
              <div key={item}>
                <div className="mb-2 h-3 w-28 animate-pulse rounded bg-[var(--usus-border)]" />
                <div className="h-2 w-full animate-pulse rounded-full bg-[var(--usus-border)]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="h-5 w-40 animate-pulse rounded bg-[var(--usus-border)]" />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-40 animate-pulse rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
              <div className="h-3 w-24 rounded bg-[var(--usus-border)]" />
              <div className="mt-5 h-5 w-3/4 rounded bg-[var(--usus-border)]" />
              <div className="mt-5 h-2 w-full rounded bg-[var(--usus-border)]" />
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="h-56 animate-pulse rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
          <div className="h-4 w-36 rounded bg-[var(--usus-border)]" />
          <div className="mt-6 space-y-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-8 rounded bg-[var(--usus-border)]" />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-16 animate-pulse rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)]" />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="h-5 w-52 animate-pulse rounded bg-[var(--usus-border)]" />
        <div className="grid gap-5 lg:grid-cols-2">
          {[1, 2].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-[var(--usus-radius)] border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
              <div className="h-3 w-24 rounded bg-[var(--usus-border)]" />
              <div className="mt-5 h-5 w-3/4 rounded bg-[var(--usus-border)]" />
              <div className="mt-3 h-3 w-full rounded bg-[var(--usus-border)]" />
              <div className="mt-2 h-3 w-2/3 rounded bg-[var(--usus-border)]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}