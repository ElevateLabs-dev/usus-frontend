"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ErrorState } from "@/components/ui/error-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageSkeleton } from "@/components/ui/skeleton";
import {
  cancelSubscription,
  changePlan,
  getPlans,
  getSubscription,
  openBillingPortal,
  startCheckout,
  type Plan,
  type PlanKey,
  type Subscription,
} from "@/services/billing-service";

/* After paying, the payment provider confirms within a few seconds. */
const CONFIRM_POLL_MS = 3000;
const CONFIRM_TIMEOUT_MS = 60000;

type Notice = {
  tone: "info" | "success" | "warning";
  text: string;
};

function Icon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "card":
      return (
        <svg {...common}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20M6 15h3" />
        </svg>
      );

    case "download":
      return (
        <svg {...common}>
          <path d="M12 3v12m-5-5 5 5 5-5" />
          <path d="M5 17v4h14v-4" />
        </svg>
      );

    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      );

    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );

    case "receipt":
      return (
        <svg {...common}>
          <path d="M4 3v18l4-2 4 2 4-2 4 2V3l-4 2-4-2-4 2z" />
          <path d="M8 9h8M8 13h8" />
        </svg>
      );

    case "shield":
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    default:
      return null;
  }
}

function formatCurrency(amount: number | string | null | undefined) {
  const value = typeof amount === "string" ? Number(amount) : amount ?? 0;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number.isFinite(value) ? value : 0);
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function shortDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

/** Strip ?checkout=... from the address bar without reloading. */
function clearCheckoutParam() {
  const url = new URL(window.location.href);
  url.searchParams.delete("checkout");
  window.history.replaceState(null, "", url.pathname + url.search);
}

export default function SubscriptionPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirming, setConfirming] = useState(false);

  const [activeModal, setActiveModal] = useState<"plans" | "cancel" | null>(
    null,
  );
  const [selectedPlan, setSelectedPlan] = useState<PlanKey | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const [planList, current] = await Promise.all([
        getPlans(),
        getSubscription(),
      ]);

      setPlans(planList);
      setSubscription(current);
    } catch (error) {
      setLoadError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  /* Back from checkout: wait until the payment is confirmed. */
  const waitForPayment = useCallback(() => {
    const started = Date.now();
    setConfirming(true);

    const check = async () => {
      try {
        const current = await getSubscription();
        setSubscription(current);

        if (current.active) {
          setConfirming(false);
          setNotice({
            tone: "success",
            text: "Payment confirmed. Your subscription is active.",
          });
          return;
        }
      } catch {
        // Keep trying until the timeout.
      }

      if (Date.now() - started > CONFIRM_TIMEOUT_MS) {
        setConfirming(false);
        setNotice({
          tone: "warning",
          text: "We haven't received the payment confirmation yet. Refresh this page in a minute; if it still isn't active, contact support.",
        });
        return;
      }

      pollTimer.current = setTimeout(check, CONFIRM_POLL_MS);
    };

    void check();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const result = new URLSearchParams(window.location.search).get(
      "checkout",
    );

    Promise.all([getPlans(), getSubscription()])
      .then(([planList, current]) => {
        if (cancelled) return;

        setPlans(planList);
        setSubscription(current);

        if (result === "success") {
          if (current.active) {
            setNotice({
              tone: "success",
              text: "Payment confirmed. Your subscription is active.",
            });
          } else {
            waitForPayment();
          }
        } else if (result === "cancelled") {
          setNotice({
            tone: "info",
            text: "Checkout was cancelled. You have not been charged.",
          });
        }
      })
      .catch((error) => {
        if (!cancelled) setLoadError(errorText(error));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
        if (result) clearCheckoutParam();
      });

    return () => {
      cancelled = true;
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [waitForPayment]);

  function closeModal() {
    setActiveModal(null);
    setModalError("");
    setCancelReason("");
  }

  async function handleSubscribe(plan: PlanKey) {
    setBusy(`subscribe-${plan}`);
    setNotice(null);

    try {
      const checkout = await startCheckout(plan);
      window.location.assign(checkout.checkout_url);
    } catch (error) {
      setNotice({ tone: "warning", text: errorText(error) });
      setBusy(null);
    }
  }

  async function handlePlanChange() {
    if (!selectedPlan || selectedPlan === subscription?.plan) {
      closeModal();
      return;
    }

    setBusy("change");
    setModalError("");

    try {
      const updated = await changePlan(selectedPlan);
      setSubscription(updated);
      closeModal();
      setNotice({
        tone: "success",
        text: "Your plan has been changed. Any difference for this month is charged or credited now.",
      });
    } catch (error) {
      setModalError(errorText(error));
    } finally {
      setBusy(null);
    }
  }

  async function handleCancellation() {
    setBusy("cancel");
    setModalError("");

    try {
      const updated = await cancelSubscription(cancelReason);
      setSubscription(updated);
      closeModal();
      setNotice({
        tone: "info",
        text: `Your subscription will end on ${formatDate(updated.current_period_end)}. You can undo this in the billing portal until then.`,
      });
    } catch (error) {
      setModalError(errorText(error));
    } finally {
      setBusy(null);
    }
  }

  async function handlePortal() {
    setBusy("portal");

    try {
      const portal = await openBillingPortal();
      window.location.assign(portal.url);
    } catch (error) {
      setNotice({ tone: "warning", text: errorText(error) });
      setBusy(null);
    }
  }

  if (loading) {
    return <PageSkeleton variant="dashboard" />;
  }

  if (loadError || !subscription) {
    return (
      <main className="w-full min-w-0">
        <ErrorState
          title="Billing could not be loaded"
          message={loadError}
          onRetry={() => {
            setLoadError("");
            setLoading(true);
            void load();
          }}
        />
      </main>
    );
  }

  const currentPlan = plans.find((plan) => plan.key === subscription.plan);
  const hasLivePlan = subscription.active && Boolean(currentPlan);
  const unpaid = subscription.status === "unpaid";
  const pastDue = subscription.status === "past_due";
  const trainees = Math.max(1, subscription.trainees);

  const voiceIncluded = subscription.voice_minutes_included ?? 0;
  const voiceUsed = subscription.voice_minutes_used ?? 0;
  const voicePercent = voiceIncluded
    ? Math.round((voiceUsed / voiceIncluded) * 100)
    : 0;

  return (
    <main className="w-full min-w-0 space-y-7">

      {/* PAGE HEADER */}

      <div>
        <p className="text-xs font-medium text-[var(--usus-primary)]">
          Organisation Settings
        </p>

        <h1 className="mt-2 text-2xl font-semibold text-[var(--usus-text)]">
          Billing & Subscription
        </h1>

        <p className="mt-2 text-sm text-[var(--usus-text-muted)]">
          Your plan, seats and voice minutes. Invoices and payment details are in the billing portal.
        </p>
      </div>

      {/* NOTICES */}

      {confirming && (
        <NoticeBox tone="info">
          Confirming your payment… this usually takes a few seconds.
        </NoticeBox>
      )}

      {notice && !confirming && (
        <NoticeBox tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}
        </NoticeBox>
      )}

      {pastDue && (
        <NoticeBox tone="warning">
          Your last payment failed and is being retried. Update your card in the billing portal to keep access.
        </NoticeBox>
      )}

      {unpaid && (
        <NoticeBox tone="warning">
          Your subscription is unpaid. Update your card in the billing portal to restore access.
        </NoticeBox>
      )}

      {hasLivePlan && currentPlan ? (
        <>
          {/* BILLING OVERVIEW */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <OverviewCard
              label="Current plan"
              value={currentPlan.name}
              detail={`${formatCurrency(currentPlan.price_per_trainee)} per trainee / month`}
            />

            <OverviewCard
              label="Monthly cost"
              value={formatCurrency(subscription.amount)}
              detail={`For ${subscription.seats} seat${subscription.seats === 1 ? "" : "s"}`}
            />

            <OverviewCard
              label="Seats"
              value={`${subscription.seats}`}
              detail={`${subscription.trainees} active trainee${subscription.trainees === 1 ? "" : "s"}`}
            />

            <OverviewCard
              label={subscription.cancel_at_period_end ? "Ends on" : "Next renewal"}
              value={shortDate(subscription.current_period_end)}
              detail={formatDate(subscription.current_period_end)}
            />

          </section>

          {/* MAIN BILLING LAYOUT */}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">

            <div className="min-w-0 space-y-6">

              {/* CURRENT PLAN */}

              <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)]">

                <div className="flex flex-col justify-between gap-4 border-b border-[var(--usus-border)] p-5 sm:flex-row sm:items-center">

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--usus-text-muted)]">
                      Current subscription
                    </p>

                    <h2 className="mt-2 text-xl font-semibold text-[var(--usus-text)]">
                      {currentPlan.name}
                    </h2>

                    <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
                      {currentPlan.description}
                    </p>
                  </div>

                  <StatusBadge subscription={subscription} />

                </div>

                <div className="grid gap-6 p-5 sm:grid-cols-2">

                  <div>
                    <p className="text-xs text-[var(--usus-text-muted)]">
                      Subscription price
                    </p>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-semibold text-[var(--usus-text)]">
                        {formatCurrency(subscription.amount)}
                      </span>

                      <span className="text-sm text-[var(--usus-text-muted)]">
                        / month
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[var(--usus-text-muted)]">
                      {subscription.seats} × {formatCurrency(currentPlan.price_per_trainee)} per trainee
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[var(--usus-text-muted)]">
                      {subscription.cancel_at_period_end ? "Access ends on" : "Next billing date"}
                    </p>

                    <p className="mt-3 text-lg font-semibold text-[var(--usus-text)]">
                      {formatDate(subscription.current_period_end)}
                    </p>

                    <p className="mt-2 text-xs text-[var(--usus-text-muted)]">
                      {subscription.cancel_at_period_end
                        ? "Your subscription will not renew. Undo this in the billing portal."
                        : "Your subscription renews automatically."}
                    </p>
                  </div>

                </div>

                <div className="flex flex-wrap gap-3 border-t border-[var(--usus-border)] p-5">

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan(subscription.plan);
                      setActiveModal("plans");
                    }}
                    disabled={subscription.cancel_at_period_end || busy !== null}
                    className="bg-[var(--usus-primary)] px-5 py-2.5 text-sm font-medium text-[var(--usus-on-primary)] transition-colors hover:bg-[var(--usus-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Change plan
                  </button>

                  {subscription.cancel_at_period_end ? (
                    <button
                      type="button"
                      onClick={handlePortal}
                      disabled={busy !== null}
                      className="border border-[var(--usus-border)] px-5 py-2.5 text-sm text-[var(--usus-text)] transition-colors hover:bg-[var(--usus-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busy === "portal" ? "Opening…" : "Keep my subscription"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveModal("cancel")}
                      disabled={busy !== null}
                      className="border border-[var(--usus-border)] px-5 py-2.5 text-sm text-[var(--usus-text)] transition-colors hover:bg-[var(--usus-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel plan
                    </button>
                  )}

                </div>

              </section>

              {/* VOICE MINUTES */}

              <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">

                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="font-semibold text-[var(--usus-text)]">
                      Voice minutes this month
                    </h2>

                    <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
                      Shared by your whole organisation. Text role-play is unlimited.
                    </p>
                  </div>

                  <p className="text-sm font-medium text-[var(--usus-text)]">
                    {Math.round(voiceUsed)} / {voiceIncluded} min
                  </p>
                </div>

                <ProgressBar value={voicePercent} className="mt-4" />

                <p className="mt-3 text-xs text-[var(--usus-text-muted)]">
                  {voiceUsed >= voiceIncluded
                    ? "All voice minutes are used. Voice role-play is paused until your next billing date."
                    : `${Math.max(0, Math.round(voiceIncluded - voiceUsed))} minutes left · ${currentPlan.voice_minutes_per_trainee} minutes per seat, renewed every billing month.`}
                </p>

              </section>

              {/* PAYMENTS AND INVOICES */}

              <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)]">

                <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">

                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-16 shrink-0 items-center justify-center border border-[var(--usus-border)] bg-[var(--usus-surface-soft)]">
                      <Icon name="card" size={25} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-[var(--usus-text)]">
                        Payment method & invoices
                      </h2>

                      <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
                        Update your card and download invoices in the secure billing portal.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePortal}
                    disabled={busy !== null}
                    className="inline-flex items-center justify-center gap-2 border border-[var(--usus-border)] px-4 py-2 text-sm text-[var(--usus-text)] hover:bg-[var(--usus-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Icon name="receipt" size={15} />
                    {busy === "portal" ? "Opening…" : "Open billing portal"}
                  </button>

                </div>

                <div className="flex items-center gap-2 border-t border-[var(--usus-border)] px-5 py-3 text-xs text-[var(--usus-text-muted)]">
                  <Icon name="shield" size={15} />
                  Payment information is handled securely by our payment provider.
                </div>

              </section>

            </div>

            {/* RIGHT SIDEBAR */}

            <aside className="space-y-5">

              <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">

                <h3 className="font-semibold text-[var(--usus-text)]">
                  Billing summary
                </h3>

                <div className="mt-5 space-y-4">

                  <SummaryRow label="Current plan" value={currentPlan.name} />

                  <SummaryRow
                    label="Price per trainee"
                    value={`${formatCurrency(currentPlan.price_per_trainee)} / month`}
                  />

                  <SummaryRow
                    label="Seats"
                    value={`${subscription.seats}`}
                  />

                  <SummaryRow
                    label="Voice minutes"
                    value={`${voiceIncluded} min / month`}
                  />

                  <div className="border-t border-[var(--usus-border)] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[var(--usus-text-muted)]">
                        Monthly total
                      </span>

                      <span className="font-semibold text-[var(--usus-text)]">
                        {formatCurrency(subscription.amount)}
                      </span>
                    </div>
                  </div>

                </div>

              </section>

              <SeatsExplainer />

              <HelpCard />

            </aside>

          </div>
        </>
      ) : (
        /* NO ACTIVE PLAN: CHOOSE ONE */

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">

          <div className="min-w-0 space-y-6">

            <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
              <h2 className="font-semibold text-[var(--usus-text)]">
                {subscription.status === "canceled"
                  ? "Your subscription has ended"
                  : "Choose a plan"}
              </h2>

              <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
                You pay per active trainee. You have {subscription.trainees} active trainee{subscription.trainees === 1 ? "" : "s"}, so you would start with {trainees} seat{trainees === 1 ? "" : "s"}.
              </p>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              {plans.map((plan) => (
                <PlanCard key={plan.key} plan={plan} seats={trainees}>
                  <button
                    type="button"
                    onClick={() => handleSubscribe(plan.key)}
                    disabled={!plan.available || unpaid || confirming || busy !== null}
                    className="w-full bg-[var(--usus-primary)] px-5 py-2.5 text-sm font-medium text-[var(--usus-on-primary)] transition-colors hover:bg-[var(--usus-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy === `subscribe-${plan.key}`
                      ? "Opening checkout…"
                      : plan.available
                        ? `Subscribe to ${plan.name}`
                        : "Not available yet"}
                  </button>
                </PlanCard>
              ))}
            </div>

            {unpaid && (
              <button
                type="button"
                onClick={handlePortal}
                disabled={busy !== null}
                className="inline-flex items-center gap-2 border border-[var(--usus-border)] px-4 py-2 text-sm text-[var(--usus-text)] hover:bg-[var(--usus-surface-soft)] disabled:opacity-50"
              >
                <Icon name="card" size={15} />
                {busy === "portal" ? "Opening…" : "Update payment method"}
              </button>
            )}

          </div>

          <aside className="space-y-5">
            <SeatsExplainer />
            <HelpCard />
          </aside>

        </div>
      )}

      {/* MODALS */}

      {activeModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && busy === null) {
              closeModal();
            }
          }}
        >

          <div className="my-auto w-full max-w-2xl border border-[var(--usus-border)] bg-[var(--usus-surface)] shadow-2xl">

            <div className="flex items-center justify-between border-b border-[var(--usus-border)] p-5">

              <div>
                <h2 className="text-lg font-semibold text-[var(--usus-text)]">
                  {activeModal === "plans" ? "Change plan" : "Cancel subscription"}
                </h2>

                <p className="mt-1 text-xs text-[var(--usus-text-muted)]">
                  {activeModal === "plans"
                    ? "The difference for the rest of this month is charged now; a cheaper plan leaves a credit for your next invoices."
                    : "Review what happens before cancelling."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={busy !== null}
                className="text-[var(--usus-text-muted)] hover:text-[var(--usus-text)]"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>

            </div>

            <div className="p-5">

              {activeModal === "plans" && (
                <div className="space-y-4">

                  {plans.map((plan) => (
                    <button
                      key={plan.key}
                      type="button"
                      onClick={() => setSelectedPlan(plan.key)}
                      disabled={!plan.available}
                      className={`w-full border p-5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        selectedPlan === plan.key
                          ? "border-[var(--usus-primary)] bg-[var(--usus-primary-soft)]"
                          : "border-[var(--usus-border)] hover:bg-[var(--usus-surface-soft)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-[var(--usus-text)]">
                            {plan.name}
                            {plan.key === subscription.plan && (
                              <span className="ml-2 text-xs font-normal text-[var(--usus-text-muted)]">
                                (current)
                              </span>
                            )}
                          </h3>

                          <p className="mt-1 text-xs text-[var(--usus-text-muted)]">
                            {plan.description}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold text-[var(--usus-text)]">
                            {formatCurrency(Number(plan.price_per_trainee) * subscription.seats)}/mo
                          </p>

                          <p className="mt-1 text-xs text-[var(--usus-text-muted)]">
                            {formatCurrency(plan.price_per_trainee)} × {subscription.seats} seat{subscription.seats === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>

                      <FeatureList features={plan.features} />
                    </button>
                  ))}

                  {modalError && <ModalError text={modalError} />}

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={busy !== null}
                      className="border border-[var(--usus-border)] px-5 py-2.5 text-sm text-[var(--usus-text)]"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handlePlanChange}
                      disabled={busy !== null || selectedPlan === subscription.plan}
                      className="bg-[var(--usus-primary)] px-5 py-2.5 text-sm font-medium text-[var(--usus-on-primary)] hover:bg-[var(--usus-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busy === "change" ? "Changing…" : "Change plan"}
                    </button>
                  </div>

                </div>
              )}

              {activeModal === "cancel" && (
                <div>

                  <div className="border border-[var(--usus-border)] bg-[var(--usus-surface-soft)] p-4">
                    <p className="text-sm font-medium text-[var(--usus-text)]">
                      Are you sure you want to cancel your subscription?
                    </p>

                    <p className="mt-2 text-sm leading-6 text-[var(--usus-text-muted)]">
                      Your team keeps access until {formatDate(subscription.current_period_end)}, and it will not renew after that. You can undo this in the billing portal until then.
                    </p>
                  </div>

                  <label className="mt-5 block text-xs font-medium text-[var(--usus-text-muted)]">
                    Why are you cancelling? (optional)
                    <textarea
                      value={cancelReason}
                      onChange={(event) => setCancelReason(event.target.value)}
                      maxLength={255}
                      rows={3}
                      className="mt-2 w-full border border-[var(--usus-border)] bg-[var(--usus-surface)] p-3 text-sm text-[var(--usus-text)] outline-none focus:border-[var(--usus-primary)]"
                    />
                  </label>

                  {modalError && <ModalError text={modalError} />}

                  <div className="mt-6 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={busy !== null}
                      className="border border-[var(--usus-border)] px-5 py-2.5 text-sm text-[var(--usus-text)]"
                    >
                      Keep subscription
                    </button>

                    <button
                      type="button"
                      onClick={handleCancellation}
                      disabled={busy !== null}
                      className="bg-[var(--usus-danger)] px-5 py-2.5 text-sm font-medium text-[var(--usus-on-danger)] disabled:opacity-50"
                    >
                      {busy === "cancel" ? "Cancelling…" : "Confirm cancellation"}
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

/* ============================================================
   PLAN CARD
============================================================ */

function PlanCard({
  plan,
  seats,
  children,
}: {
  plan: Plan;
  seats: number;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
      <h3 className="text-lg font-semibold text-[var(--usus-text)]">
        {plan.name}
      </h3>

      <p className="mt-1 text-sm text-[var(--usus-text-muted)]">
        {plan.description}
      </p>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-[var(--usus-text)]">
          {formatCurrency(plan.price_per_trainee)}
        </span>
        <span className="text-sm text-[var(--usus-text-muted)]">
          per trainee / month
        </span>
      </div>

      <p className="mt-1 text-xs text-[var(--usus-text-muted)]">
        {formatCurrency(Number(plan.price_per_trainee) * seats)} / month for {seats} seat{seats === 1 ? "" : "s"}
      </p>

      <FeatureList features={plan.features} />

      <div className="mt-auto pt-6">{children}</div>
    </section>
  );
}

function FeatureList({ features }: { features: string[] }) {
  return (
    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
      {features.map((feature) => (
        <li
          key={feature}
          className="flex items-center gap-2 text-xs text-[var(--usus-text-muted)]"
        >
          <span className="shrink-0 text-[var(--usus-primary)]">
            <Icon name="check" size={13} />
          </span>
          {feature}
        </li>
      ))}
    </ul>
  );
}

/* ============================================================
   STATUS, NOTICES, SIDEBAR CARDS
============================================================ */

function StatusBadge({ subscription }: { subscription: Subscription }) {
  const ending = subscription.cancel_at_period_end;
  const warning = subscription.status === "past_due";

  const label = ending
    ? `Ends ${shortDate(subscription.current_period_end)}`
    : warning
      ? "Payment failed"
      : subscription.status === "trialing"
        ? "Trial"
        : "Active";

  return (
    <span
      className={`w-fit px-3 py-1.5 text-xs font-medium ${
        ending || warning
          ? "bg-[var(--usus-surface-soft)] text-[var(--usus-danger)]"
          : "bg-[var(--usus-primary-soft)] text-[var(--usus-primary)]"
      }`}
    >
      {label}
    </span>
  );
}

function NoticeBox({
  tone,
  children,
  onClose,
}: {
  tone: Notice["tone"];
  children: React.ReactNode;
  onClose?: () => void;
}) {
  const styles = {
    info: "border-[var(--usus-border)] bg-[var(--usus-surface-soft)] text-[var(--usus-text)]",
    success:
      "border-[var(--usus-primary)] bg-[var(--usus-primary-soft)] text-[var(--usus-text)]",
    warning:
      "border-[var(--usus-danger)] bg-[var(--usus-surface-soft)] text-[var(--usus-text)]",
  };

  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-4 border p-4 text-sm ${styles[tone]}`}
    >
      <p>{children}</p>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="text-[var(--usus-text-muted)] hover:text-[var(--usus-text)]"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

function ModalError({ text }: { text: string }) {
  return (
    <p className="mt-4 border border-[var(--usus-danger)] bg-[var(--usus-surface-soft)] p-3 text-sm text-[var(--usus-danger)]">
      {text}
    </p>
  );
}

function SeatsExplainer() {
  return (
    <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
      <h3 className="font-semibold text-[var(--usus-text)]">
        How seats work
      </h3>

      <ul className="mt-3 space-y-2 text-xs leading-5 text-[var(--usus-text-muted)]">
        <li>You pay for each active trainee. Managers and admins are free.</li>
        <li>Adding a trainee adds a seat; you are charged for the rest of the month straight away.</li>
        <li>Deactivating a trainee removes a seat and leaves a credit for your next invoice.</li>
      </ul>
    </section>
  );
}

function HelpCard() {
  return (
    <section className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">
      <h3 className="font-semibold text-[var(--usus-text)]">
        Need help?
      </h3>

      <p className="mt-2 text-sm leading-6 text-[var(--usus-text-muted)]">
        Contact our team if you have questions about your subscription or billing.
      </p>

      <a
        href="mailto:support@usus.com"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--usus-primary)] hover:underline"
      >
        Contact support
        <Icon name="arrow" size={15} />
      </a>
    </section>
  );
}

/* ============================================================
   OVERVIEW CARD
============================================================ */

function OverviewCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="border border-[var(--usus-border)] bg-[var(--usus-surface)] p-5">

      <p className="text-xs text-[var(--usus-text-muted)]">
        {label}
      </p>

      <p className="mt-3 text-xl font-semibold text-[var(--usus-text)]">
        {value}
      </p>

      <p className="mt-2 text-xs text-[var(--usus-text-soft)]">
        {detail}
      </p>

    </div>
  );
}

/* ============================================================
   SUMMARY ROW
============================================================ */

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-[var(--usus-text-muted)]">
        {label}
      </span>

      <span className="text-xs font-medium text-[var(--usus-text)]">
        {value}
      </span>
    </div>
  );
}

