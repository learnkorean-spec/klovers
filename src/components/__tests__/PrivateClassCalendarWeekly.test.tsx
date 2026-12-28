import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// The calendar shows one month at a time, so at the end of a month the second day below
// would fall on the next page. The clock stands on the 10th.
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-03-10T08:00:00Z") });

const rpc = vi.fn(async (name: string) => name === "get_free_times"
  // Two Mondays-or-whatever a week apart, plus another weekday.
  ? { data: [at(3, 9), at(3, 10), at(5, 12)], error: null }
  : { data: "id", error: null });
function at(d: number, h: number) { const x = new Date(); x.setUTCDate(x.getUTCDate() + d); x.setUTCHours(h, 0, 0, 0); return x.toISOString(); }

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (n: string) => rpc(n),
    auth: { getSession: vi.fn(async () => ({ data: { session: { user: { id: "u", email: "s@example.com", user_metadata: { name: "Sara" } } } } })) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { name: "Sara" }, error: null }) }) }) }),
  },
}));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));

import PrivateClassCalendar from "../PrivateClassCalendar";

describe("weekly picker for a private student", () => {
  it("takes several days, one time per weekday, without asking for name again", async () => {
    const { container } = render(<PrivateClassCalendar language="student" />);
    const days = () => Array.from(container.querySelectorAll<HTMLButtonElement>("button[aria-label^='20']")).filter((b) => !b.disabled);
    await waitFor(() => expect(days().length).toBe(2));
    const times = () => Array.from(container.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")).filter((b) => !b.getAttribute("aria-label"));
    fireEvent.click(days()[0]);
    fireEvent.click(times()[0]);
    fireEvent.click(times()[1]); // same day: replaces
    fireEvent.click(days()[1]);
    fireEvent.click(times()[0]);
    expect(screen.getByRole("button", { name: /send 2 times/i })).toBeTruthy();
    expect(screen.queryByLabelText(/your name/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /send 2 times/i }));
    await waitFor(() => expect(rpc.mock.calls.filter((c) => c[0] === "suggest_class_time").length).toBe(2));
  });
});

describe("coming back from sign up", () => {
  it("puts back the chosen times that are still free", async () => {
    const onPicks = vi.fn();
    render(<PrivateClassCalendar language="english" onPicks={onPicks} initialPicks={[at(3, 9), at(4, 9)]} initialTimezone="UTC" />);
    await waitFor(() => expect(onPicks).toHaveBeenLastCalledWith([at(3, 9)], "UTC"));
  });
});
