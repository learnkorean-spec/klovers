import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { localDateKey } from "@/types/students";
import { TIMEZONE } from "@/constants/scheduling";
import UpcomingPrivateClasses from "../UpcomingPrivateClasses";

const today = localDateKey(new Date(), TIMEZONE);
const student = (id: string, full_name: string, meeting_url: string) => ({
  id, full_name, meeting_url, classes: [],
});
const session = (student_id: string) => ({
  id: `s-${student_id}`, student_id, class_id: null, session_date: today, start_time: "00:00:00",
});

vi.mock("@/hooks/admin/useMyStudents", () => ({
  useMyStudents: () => ({
    data: [student("r", "Renad", "meet/a"), student("n", "Naira", "meet/a"), student("x", "Solo", "meet/b")],
  }),
  useUpcomingScheduledSessions: () => ({
    data: [session("r"), session("n"), session("x")], isLoading: false,
  }),
}));

describe("UpcomingPrivateClasses", () => {
  it("shows classmates in one group card and others on their own", () => {
    render(<UpcomingPrivateClasses />);
    const card = screen.getByText("Renad").parentElement;
    expect(card).toContainElement(screen.getByText("Naira"));
    expect(card).not.toContainElement(screen.getByText("Solo"));
    expect(screen.getAllByLabelText("Group class")).toHaveLength(1);
  });
});
