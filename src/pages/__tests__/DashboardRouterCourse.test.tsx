import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";

/** A student of another language never lands on the Korean dashboard (23 Dec 2026). */
const state = vi.hoisted(() => ({ mine: null as any, roster: null as any, classes: [] as any[] }));

vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/SavedAudioCard", () => ({ default: () => null }));
vi.mock("@/components/StudentSelfService", () => ({ default: () => null }));
vi.mock("@/components/LevelConfirmBanner", () => ({ default: () => null }));
vi.mock("@/components/exchange/ExchangeAnnouncement", () => ({ default: () => null }));
vi.mock("@/pages/StudentDashboard", () => ({ default: () => <p>KOREAN DASHBOARD</p> }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (table: string) => {
    const b: any = new Proxy(() => {}, {
      get(_t, prop) {
        if (prop === "then") return (res: (v: unknown) => void) => res({ data: table === "teacher_student_classes" ? state.classes : [], error: null, count: 0 });
        if (prop === "maybeSingle") return async () => ({ data: table === "teacher_students" ? state.roster : null, error: null });
        return () => b;
      },
    });
    return b;
  };
  return { supabase: {
    from,
    rpc: async (fn: string) => ({ data: fn === "my_course" ? state.mine : [], error: null }),
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1", user_metadata: {} } } }, error: null }) },
  } };
});

import DashboardRouter from "../DashboardRouter";

const open = (path: string) => render(
  <LanguageProvider><MemoryRouter initialEntries={[path]}><DashboardRouter /></MemoryRouter></LanguageProvider>,
);
const seat = {
  id: "s1", course: "hungarian", level: 1, track: null, day_of_week: 1, start_time: "18:00", timezone: "Africa/Cairo",
  duration_min: 45, start_date: null, status: "reserved", pay_due_at: null, price_label: "1,750 EGP", link_code: "abc", meeting_url: null,
};

describe("/dashboard by language", () => {
  afterEach(() => { cleanup(); state.mine = null; state.roster = null; state.classes = []; });

  it("shows a Hungarian group student her seat, without a roster row", async () => {
    state.mine = { korean: false, other: "hungarian", seats: [seat] };
    open("/dashboard");
    await screen.findByText(/My lessons \(Hungarian\)/);
    expect(screen.getByText(/seat is reserved/)).toBeTruthy();
    expect(document.querySelector('a[href="https://t.me/learnkoreanwithkloversbot?start=abc"]')).toBeTruthy();
    expect(document.querySelector('a[href="/hu/listen"]')).toBeTruthy();
    expect(screen.queryByText("KOREAN DASHBOARD")).toBeNull();
  });

  it("lists the weekly classes of a website booking, which have an end date", async () => {
    state.mine = { korean: false, other: "arabic", seats: [] };
    state.roster = { id: "t1", full_name: "Sara", subject: "arabic", meeting_url: "https://meet.google.com/x" };
    state.classes = [{ id: "c1", weekday: 3, start_time: "12:00", duration_minutes: 60, timezone: "Asia/Kuala_Lumpur", effective_from: "2020-01-01", effective_to: "2099-01-01" }];
    open("/dashboard");
    await screen.findByText(/My lessons \(Arabic\): Sara/);
    expect(screen.queryByText(/No weekly time recorded/)).toBeNull();
    expect(screen.getByText(/Join the lesson/)).toBeTruthy();
  });

  it("keeps the Korean dashboard for a Korean student, with a link to the other language", async () => {
    state.mine = { korean: true, other: "hungarian", seats: [] };
    open("/dashboard");
    await screen.findByText("KOREAN DASHBOARD");
    expect(screen.getByText("Open my Hungarian dashboard")).toBeTruthy();
    cleanup();
    open("/dashboard?course=hungarian");
    await waitFor(() => expect(screen.getByText(/My lessons \(Hungarian\)/)).toBeTruthy());
  });
});
