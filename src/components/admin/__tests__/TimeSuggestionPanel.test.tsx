import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

const start = "2026-12-22T11:00:00.000Z"; // 19:00 Cairo (UTC+2)... 13:00 Cairo, checked below by label only
const row = (id: string, name: string) => ({
  id, user_id: null, name, contact: "+201143177031", source: "personal_trial_hungarian",
  starts_at: start, duration_min: 60, timezone: "Africa/Cairo", country: "Egypt", note: "after work",
  status: "pending", created_at: "2026-12-19T12:52:30Z",
});
const resolveRpc = vi.fn(async () => ({ data: "confirmed", error: null }));
const invoke = vi.fn(async (_name: string, _opts: any) => ({ data: { ok: true, via: ["telegram"] }, error: null }));

vi.mock("@/integrations/supabase/client", () => {
  const table = (rows: any[]) => {
    const q: any = { select: () => q, eq: () => q, neq: () => q, gte: () => q, lte: () => q, ilike: () => q, limit: () => Promise.resolve({ data: [] }),
      maybeSingle: () => Promise.resolve({ data: rows[0], error: null }), then: (f: any) => Promise.resolve({ data: rows.slice(1) }).then(f) };
    return q;
  };
  return { supabase: {
    from: () => table([row("a", "Yahya"), row("b", "Arwa")]),
    functions: { invoke: (name: string, opts: any) => invoke(name, opts) },
    rpc: (name: string, args: any) => name === "get_free_times" ? Promise.resolve({ data: [start] }) : resolveRpc(args),
  } };
});
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));

import { TimeSuggestionPanel } from "../TimeSuggestionPanel";

describe("TimeSuggestionPanel", () => {
  it("shows details, 30 minute trial length, free check and confirms a group", async () => {
    const done = vi.fn();
    render(<TimeSuggestionPanel id="a" onDone={done} />);
    await waitFor(() => expect(screen.getByText("Yahya")).toBeTruthy());
    expect(screen.getByText("Free trial: Hungarian")).toBeTruthy();
    expect(screen.getByText("30 minutes")).toBeTruthy();
    expect(screen.getByText("Egypt · Africa/Cairo")).toBeTruthy();
    await waitFor(() => expect(screen.getByText(/Still free/)).toBeTruthy());
    expect(screen.getByText(/1 more waiting/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Confirm all 2 together/ }));
    await waitFor(() => expect(resolveRpc).toHaveBeenCalledTimes(2));
    expect(done).toHaveBeenCalled();
    // Each confirmed student is told automatically (Re, 20 Dec 2026).
    expect(invoke).toHaveBeenCalledWith("time-suggestion-notify", { body: { id: "a" } });
    expect(invoke).toHaveBeenCalledWith("time-suggestion-notify", { body: { id: "b" } });
    await waitFor(() => expect(screen.getByText(/Student told automatically by Telegram/)).toBeTruthy());
  });
});
