import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));

import PersonalTrialBooking from "../PersonalTrialBooking";

const slot = { id: "a", date: "2027-01-05", start_time: "18:00", start_time_12h: "6:00 PM", duration_min: 30, timezone: "Africa/Cairo", audience: "english_speakers", booked: 0 };

describe("trial times loading", () => {
  beforeEach(() => invoke.mockReset());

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
