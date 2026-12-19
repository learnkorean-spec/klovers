import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const rpc = vi.fn(async (name: string, args?: any) => {
  if (name === "hu_group_overview") {
    return { data: [
      { id: "s1", name: "Mon", day_of_week: 1, start_time: "19:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "forming", taken: 2 },
      { id: "s2", name: "Wed", day_of_week: 3, start_time: "11:00", timezone: "Africa/Cairo", duration_min: 45, capacity: 8, min_to_run: 3, status: "forming", taken: 8 },
    ] };
  }
  return { data: "abc123code", error: null };
});
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: (n: string, a?: any) => rpc(n, a) } }));

import HungarianGroupPicker, { nextOccurrence } from "../HungarianGroupPicker";

const tr = (en: string) => en;

describe("nextOccurrence", () => {
  it("finds the next Monday 19:00 Cairo as 17:00 UTC in winter", () => {
    const at = nextOccurrence("Africa/Cairo", 1, "19:00", new Date("2026-12-19T10:00:00Z"));
    expect(at.toISOString()).toBe("2026-12-21T17:00:00.000Z");
  });
  it("moves to next week when today's time has passed", () => {
    const at = nextOccurrence("Africa/Cairo", 6, "11:00", new Date("2026-12-19T10:00:00Z")); // Sat 12:00 Cairo already past 11:00
    expect(at.toISOString()).toBe("2026-12-26T09:00:00.000Z");
  });
});

describe("HungarianGroupPicker", () => {
  it("shows seat progress, disables a full class, reserves and offers the Telegram link", async () => {
    render(<HungarianGroupPicker tr={tr} accentColor="#003" />);
    await waitFor(() => expect(screen.getByText(/2 of 3 students needed to start/)).toBeTruthy());
    expect(screen.getByRole("button", { name: "Full" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save my seat" }));
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Yahya" } });
    fireEvent.change(screen.getByLabelText("WhatsApp number or email"), { target: { value: "+201143177031" } });
    fireEvent.change(screen.getByLabelText("Country"), { target: { value: "Egypt" } });
    expect(screen.getByText(/1,750 EGP/)).toBeTruthy();
    const dialogButtons = screen.getAllByRole("button", { name: "Save my seat" });
    fireEvent.click(dialogButtons[dialogButtons.length - 1]);
    await waitFor(() => expect(screen.getByRole("link", { name: /Open Telegram/ })).toBeTruthy());
    expect((screen.getByRole("link", { name: /Open Telegram/ }) as HTMLAnchorElement).href).toContain("?start=abc123code");
    const call = rpc.mock.calls.find((c) => c[0] === "hu_reserve_seat")!;
    expect(call[1]).toMatchObject({ _slot: "s1", _country: "Egypt", _price_label: "1,750 EGP" });
  });
});
