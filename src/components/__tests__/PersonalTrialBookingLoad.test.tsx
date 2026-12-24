import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));

import PersonalTrialBooking from "../PersonalTrialBooking";

const slot = { id: "a", date: "2027-01-05", start_time: "18:00", start_time_12h: "6:00 PM", duration_min: 30, timezone: "Africa/Cairo", audience: "english_speakers", booked: 0 };

describe("trial times loading", () => {
  const file = vi.fn();
  beforeEach(() => {
    invoke.mockReset();
    file.mockReset().mockResolvedValue({ ok: false });
    vi.stubGlobal("fetch", file);
  });
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  const saveFile = (slots: unknown[]) => file.mockResolvedValue({ ok: true, json: async () => ({ hungarian: slots }) });

  it("shows the saved times at once, then the live ones", async () => {
    saveFile([{ ...slot, id: "old", date: day(3), start_time: "10:00" }, { ...slot, id: "past", date: day(-3) }]);
    let answer: (v: unknown) => void = () => {};
    invoke.mockReturnValue(new Promise((r) => { answer = r; }));
    render(<PersonalTrialBooking language="hungarian" />);
    expect(await screen.findByText(/Pick a day and a time/)).toBeTruthy();
    expect(screen.getAllByText(/your time/)).toHaveLength(1);
    answer({ data: { slots: [slot, { ...slot, id: "b", start_time: "19:00" }] }, error: null });
    await waitFor(() => expect(screen.getAllByText(/your time/)).toHaveLength(2));
  });

  it("keeps the saved times when the server does not answer", async () => {
    saveFile([{ ...slot, date: day(3) }]);
    invoke.mockResolvedValue({ data: null, error: new Error("503") });
    render(<PersonalTrialBooking language="hungarian" />);
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
    await screen.findByText(/Pick a day and a time/);
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("tries once more when the first request fails", async () => {
    invoke.mockResolvedValueOnce({ data: null, error: new Error("503") }).mockResolvedValue({ data: { slots: [slot] }, error: null });
    render(<PersonalTrialBooking language="hungarian" />);
    expect(await screen.findByText(/Pick a day and a time/)).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(2);
  });

  it("offers a retry instead of saying there are no times", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("503") });
    render(<PersonalTrialBooking language="hungarian" />);
    const again = await screen.findByRole("button", { name: "Try again" });
    invoke.mockResolvedValue({ data: { slots: [slot] }, error: null });
    fireEvent.click(again);
    await waitFor(() => expect(screen.getByText(/Pick a day and a time/)).toBeTruthy());
  });
});
