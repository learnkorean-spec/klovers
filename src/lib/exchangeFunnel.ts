import { logEngagementEvent } from "@/lib/leadTracking";

/**
 * Where people stop in the Language Exchange, step by step, in lead_events
 * (source_type "exchange", the step in cta_label). Engagement only: no pixel.
 */
export type ExchangeStep =
  | "landing_view"
  | "landing_start"
  | "signup_wall"
  | "profile_form"
  | "profile_blocked"
  | "profile_created"
  | "deck_view"
  | "deck_empty"
  | "first_swipe"
  | "match"
  | "chat_open"
  | "invite_shared";

const seen = new Set<ExchangeStep>();

/** Logged once per page load per step, so a re-render never counts twice. */
export function exchangeStep(step: ExchangeStep, metadata?: Record<string, unknown>): void {
  if (seen.has(step)) return;
  seen.add(step);
  void logEngagementEvent({ source_type: "exchange", cta_label: step, metadata });
}
