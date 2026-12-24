import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";

/** The first sign-in asks which course and how to start, once (24 Dec 2026). */
const state = vi.hoisted(() => ({ mine: { korean: false, other: null, seats: [] } as any, error: null as any, meta: {} as any, saved: [] as any[] }));

vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/LevelConfirmBanner", () => ({ default: () => null }));
vi.mock("@/lib/leadTracking", () => ({ logEngagementEvent: async () => {} }));
vi.mock("@/pages/StudentDashboard", () => ({ default: () => <p>KOREAN DASHBOARD</p> }));
vi.mock("@/integrations/supabase/client", () => {
  const b: any = new Proxy(() => {}, {
    get(_t, prop) {
      if (prop === "then") return (res: (v: unknown) => void) => res({ data: [], error: null, count: 0 });
      if (prop === "maybeSingle") return async () => ({ data: null, error: null });
      return () => b;
    },
  });
  const user = () => ({ id: "u1", user_metadata: state.meta });
  return { supabase: {
    from: () => b,
    rpc: async () => ({ data: state.error ? null : state.mine, error: state.error }),
    auth: {
      getSession: async () => ({ data: { session: { user: user() } }, error: null }),
      getUser: async () => ({ data: { user: user() }, error: null }),
      updateUser: async ({ data }: any) => { state.saved.push(data); state.meta = { ...state.meta, ...data }; return { error: null }; },
    },
  } };
});

import DashboardRouter from "../DashboardRouter";

const Where = () => { const l = useLocation(); return <p>AT {l.pathname}{l.hash}</p>; };
const open = () => render(
  <LanguageProvider><MemoryRouter initialEntries={["/dashboard"]}><Routes>
    <Route path="/dashboard" element={<DashboardRouter />} />
    <Route path="*" element={<Where />} />
  </Routes></MemoryRouter></LanguageProvider>,
);

describe("first sign-in", () => {
  afterEach(() => { cleanup(); state.mine = { korean: false, other: null, seats: [] }; state.error = null; state.meta = {}; state.saved = []; });

  it("asks the course, then how to start, and opens the trial of that course", async () => {
    open();
    await screen.findByText("Which course are you interested in?");
    fireEvent.click(screen.getByRole("button", { name: /Hungarian/ }));
    fireEvent.click(await screen.findByRole("button", { name: /free trial class/ }));
    await screen.findByText("AT /learn-hungarian#trial");
    expect(state.saved).toEqual([{ learning_language: "hungarian", course_intent: "trial" }]);
  });

  it("opens the enrol page of the course for someone who wants to join", async () => {
    open();
    fireEvent.click(await screen.findByRole("button", { name: /English/ }));
    fireEvent.click(await screen.findByRole("button", { name: /Join the course now/ }));
    await screen.findByText("AT /enroll/english");
  });

  it("asks only the second question when the sign-up form already has the language", async () => {
    state.meta = { learning_language: "korean" };
    open();
    fireEvent.click(await screen.findByRole("button", { name: /Look around first/ }));
    await screen.findByText("KOREAN DASHBOARD");
    cleanup();
    open();
    await screen.findByText("KOREAN DASHBOARD");
  });

  it("lets someone who is not sure in, and does not ask again", async () => {
    open();
    fireEvent.click(await screen.findByRole("button", { name: "I'm not sure yet" }));
    await screen.findByText("KOREAN DASHBOARD");
    expect(state.saved).toEqual([{ course_intent: "undecided" }]);
  });

  it("never stops a student with a course, or anyone when the check fails", async () => {
    state.mine = { korean: true, other: null, seats: [] };
    open();
    await screen.findByText("KOREAN DASHBOARD");
    cleanup();
    state.error = { message: "down" };
    open();
    await waitFor(() => expect(screen.getByText("KOREAN DASHBOARD")).toBeTruthy());
  });
});
