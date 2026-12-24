import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn(async () => ({ id: "t-new" }));
const link = vi.fn(async () => undefined);
const welcome = vi.fn(async () => true);
const idle = { mutateAsync: vi.fn(), mutate: vi.fn(), isPending: false };

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "admin" } }) }));
vi.mock("@/hooks/admin/useTeacherOnboarding", () => ({
  sendTeacherWelcome: (id: string) => (welcome as any)(id),
  useTeachers: () => ({ data: [], isLoading: false, error: null, refetch: vi.fn() }),
  useOnboardingSteps: () => ({ data: [] }),
  useCreateTeacher: () => ({ ...idle, mutateAsync: create }),
  useUpdateTeacher: () => idle, useDeleteTeacher: () => idle, useAssignCourse: () => idle,
  useRemoveCourse: () => idle, useUpdateCourseStatus: () => idle, useToggleStep: () => idle,
}));
vi.mock("@/hooks/admin/useTeacherApplications", () => ({
  useTeacherApplications: () => ({
    isLoading: false, error: null,
    data: [{
      id: "a1", full_name: "Test Person", email: "t@example.com", phone: null, course_levels: ["l1", "english:level_1"],
      years_experience: "over_three", message: null, languages: ["korean", "english"], class_types: ["group"], teaches_in: [],
      certificate: null, intro_link: null, timezone: "Africa/Cairo", availability: { mon: ["evening"] }, ui_language: "ar",
      access_token: "tok", status: "new", admin_notes: null, created_teacher_id: null, reviewed_at: null, created_at: "", updated_at: "",
    }],
  }),
  useUpdateApplicationStatus: () => idle,
  useLinkApplicationToTeacher: () => ({ ...idle, mutateAsync: link }),
}));

import TeacherOnboardingManager from "./TeacherOnboardingManager";

describe("accepting a teacher application", () => {
  beforeEach(() => vi.clearAllMocks());

  it("prefills the applicant, keeps their link and path, and emails them", async () => {
    render(<TeacherOnboardingManager />);
    const tab = screen.getByRole("tab", { name: /Applications/ });
    fireEvent.mouseDown(tab, { button: 0 });
    expect(await screen.findByText(/Mon evening \(Africa\/Cairo\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Accept/ }));
    const dialog = await screen.findByRole("dialog");
    expect((within(dialog).getByLabelText("Full name") as HTMLInputElement).value).toBe("Test Person");
    fireEvent.click(within(dialog).getByRole("button", { name: "Add teacher" }));
    await waitFor(() => expect(welcome).toHaveBeenCalledWith("t-new"));
    const { input, courseKeys } = (create.mock.calls as any)[0][0];
    expect(courseKeys).toEqual(["l1", "english:level_1"]);
    expect(input).toMatchObject({ email: "t@example.com", track: "experienced", onboarding_token: "tok", ui_language: "ar" });
    expect(input).not.toHaveProperty("courseKeys");
    expect(link).toHaveBeenCalledWith({ applicationId: "a1", teacherId: "t-new" });
  });
});
