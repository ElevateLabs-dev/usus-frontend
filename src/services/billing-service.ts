import { apiClient } from "@/services/api-client";

/*
 * ============================================================
 * BACKEND SHAPES
 * ============================================================
 */

export type PlanKey = "standard" | "plus";

export type SubscriptionStatus =
  | "none"
  | "trialing"
  | "active"
  | "past_due"
  | "unpaid"
  | "canceled";

export interface Plan {
  key: PlanKey;
  name: string;
  description: string;
  /** USD per trainee per month, e.g. "12.00" */
  price_per_trainee: string;
  currency: string;
  voice_minutes_per_trainee: number;
  features: string[];
  /** False until the plan is set up with the payment provider */
  available: boolean;
}

export interface Subscription {
  /** Null before the first subscription */
  plan: PlanKey | null;
  status: SubscriptionStatus;
  /** The subscription gives access right now */
  active: boolean;
  /** Trainees paid for; follows the active trainees automatically */
  seats: number;
  /** Active trainees in the organisation now */
  trainees: number;
  /** Charged each month for all seats, e.g. "36.00" */
  amount: string | null;
  currency: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  /** Shared by the whole organisation this month; null without a plan */
  voice_minutes_included: number | null;
  voice_minutes_used: number | null;
}

export interface CheckoutSession {
  checkout_url: string;
  checkout_id: string;
  expires_at: string | null;
}

/*
 * ============================================================
 * REQUESTS
 * ============================================================
 */

export function getPlans() {
  return apiClient<Plan[]>("/billing/plans");
}

export function getSubscription() {
  return apiClient<Subscription>("/billing/subscription");
}

/** Starts a checkout; send the admin to checkout_url to pay. */
export function startCheckout(plan: PlanKey) {
  return apiClient<CheckoutSession>("/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan }),
  });
}

export function changePlan(plan: PlanKey) {
  return apiClient<Subscription>("/billing/subscription", {
    method: "PATCH",
    body: JSON.stringify({ plan }),
  });
}

/** By default the plan runs until the end of the billing month. */
export function cancelSubscription(reason?: string) {
  return apiClient<Subscription>("/billing/subscription/cancel", {
    method: "POST",
    body: JSON.stringify({
      at_period_end: true,
      reason: reason?.trim() || null,
    }),
  });
}

/** A short-lived link to the billing portal: open it right away. */
export function openBillingPortal() {
  return apiClient<{ url: string }>("/billing/portal", {
    method: "POST",
  });
}
