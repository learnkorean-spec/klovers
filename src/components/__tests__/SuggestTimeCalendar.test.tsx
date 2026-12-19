import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const future = (d: number, h: number) => { const x = new Date(); x.setUTCDate(x.getUTCDate() + d); x.setUTCHours(h, 0, 0, 0); return x.toISOString(); };
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: vi.fn(async () => ({ data: [future(3, 9), future(3, 10), future(5, 12)], error: null })),
    auth: { getSession: vi.fn(async () => ({ data: { session: null } })) },
  },
}));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));

import SuggestTime from "../SuggestTime";

describe("SuggestTime calendar", () => {
  it("shows a calendar, then times for a chosen day", async () => {
    render(<SuggestTime source="test" />);
    fireEvent.click(screen.getByRole("button", { name: /suggest a time/i }));
    await waitFor(() => expect(screen.getByRole("grid")).toBeTruthy());
    expect(screen.getByText(/Pick a day to see the free times/i)).toBeTruthy();
    const enabled = screen.getAllByRole("gridcell").filter((c) => !(c as HTMLButtonElement).disabled && c.textContent);
    expect(enabled.length).toBeGreaterThan(0);
    fireEvent.click(enabled[0]);
    await waitFor(() => expect(screen.getAllByRole("button", { pressed: false }).length).toBeGreaterThan(0));
    expect(screen.queryByText(/Pick a day to see the free times/i)).toBeNull();
  });
});
