import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const SLOTS = [
  { id: "mon", name: "Mon", day_of_week: 1, start_time: "18:00:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "forming", meeting_url: null, telegram_invite_url: null, start_date: null, is_active: true, kind: "core" },
  { id: "thu", name: "Thu", day_of_week: 4, start_time: "09:00:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "forming", meeting_url: null, telegram_invite_url: null, start_date: null, is_active: true, kind: "suggested", expires_at: null },
];
const HINT = { empty_slot: "mon", empty_day: 1, empty_time: "18:00", suggested_slot: "thu", suggested_day: 4, suggested_time: "09:00", suggested_taken: 3, suggested_status: "forming" };
let hints: any[] = [];
const rpc = vi.fn(async (name: string, _args?: any) => (name === "admin_hu_swap_hints" ? { data: hints, error: null } : { data: "promoted", error: null }));
const chain = (data: any[]) => ({ select: () => ({ eq: () => ({ order: async () => ({ data }) }), neq: () => ({ order: async () => ({ data: [] }) }) }) });
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: (n: string, a?: any) => rpc(n, a), from: (t: string) => chain(t === "hu_group_slots" ? SLOTS : []) },
}));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));

import HungarianGroups, { swapHintText } from "../admin/HungarianGroups";

describe("swapHintText", () => {
  it("names the empty regular class and the filled student class", () => {
    expect(swapHintText(HINT)).toBe(
      "Monday 18:00 has had nobody for 4 weeks while Thursday 09:00 (student time) filled (3 seats). Make Thursday a regular class and retire Monday?",
    );
  });
  it("says 'is live' for a live student class", () => {
    expect(swapHintText({ ...HINT, suggested_status: "live" })).toContain("Thursday 09:00 (student time) is live.");
  });
});

describe("HungarianGroups swap hint", () => {
  beforeEach(() => rpc.mockClear());

  it("shows no hint when nothing qualifies", async () => {
    hints = [];
    render(<HungarianGroups />);
    await waitFor(() => expect(screen.getByText(/Monday 18:00 Cairo/)).toBeTruthy());
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("one button retires the empty class and makes the student class regular", async () => {
    hints = [HINT, { ...HINT, empty_slot: "wed", empty_day: 3, empty_time: "11:00" }];
    render(<HungarianGroups />);
    await waitFor(() => expect(screen.getAllByRole("alert").length).toBe(1));
    fireEvent.click(screen.getByRole("button", { name: "Make it regular and retire Monday" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("admin_hu_promote_suggested", { _empty: "mon", _suggested: "thu" }));
    expect(rpc.mock.calls.filter(([n]) => n === "admin_hu_retire_slot").length).toBe(0);
  });
});
